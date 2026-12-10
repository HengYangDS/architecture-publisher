import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { childEnvironment } from "../environment.mjs";
import { HOUSE_FILE, stagedTokens } from "../house.mjs";
import { FIGURES, SHARED, SHARED_FILE } from "../names.mjs";
import { CJK, typstProblems, typstVersion } from "../overview/typeset.mjs";
import { refuse } from "../refusal.mjs";
import { verifySupply } from "../supply.mjs";
import { composeBookletFigures } from "./figures.mjs";
import { bookletRecord } from "./record.mjs";

/**
 * The portrait booklet: the house class typesets the booklet's record into a PDF.
 * Everything is staged flat (not in a subdirectory): house.typ, booklet.typ,
 * shared.json and house.json alongside model.json and booklet.json.
 */

const run = promisify(execFile);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const BOOKLET_CLASS = fileURLToPath(new URL("./booklet.typ", import.meta.url));
const HOUSE_CLASS = fileURLToPath(new URL("../overview/house.typ", import.meta.url));
const TABLE = fileURLToPath(SHARED_FILE);

/**
 * Compose the figures and typeset the portrait booklet.
 * @param {{ model: any, modelBytes: Buffer, views: readonly any[],
 *   publisher: string, icons: any, typefaces: any, style: any,
 *   pin: { release: string | null, date: string | null }, time: number | null }} input
 *   `model` is the normalized model (for figure composition); `modelBytes` is the model file as
 *   read (for the record, which takes the raw JSON); `time` is the time the booklet is dated by, in seconds, or none.
 * @returns {Promise<{ pdf: Buffer, pages: number, typst: string, house: string }>}
 */
export async function typesetBooklet({
  model,
  modelBytes,
  views,
  publisher,
  icons,
  typefaces,
  style,
  pin,
  time,
}) {
  const typst = "typst";
  const version = await typstVersion(typst, "booklet");
  const [house, fonts] = await Promise.all([verifySupply("house"), verifySupply("fonts")]);
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-"));
  const figureDir = path.join(root, FIGURES);
  await fs.mkdir(figureDir);
  const out = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-out-"));
  try {
    // The record reads the raw JSON model, whose details are objects, and the model's kinds as a map. Every view is
    // stated from the plan: a declared view's tiers may name groups and not parts, and an automatic plan's views are
    // not declared at all. Its members are its tiers' parts, or the parts it does not take as context.
    const parsed = JSON.parse(modelBytes.toString("utf8"));
    const rawModel = {
      ...parsed,
      kinds: Object.fromEntries(model.kinds.map((kind) => [kind.id, { label: kind.label }])),
      views: views.map((view) => ({
        id: view.id,
        title: view.title,
        question: view.question,
        summary: view.summary,
        members: view.tiers
          ? view.tiers.flatMap((tier) => tier.members)
          : view.components.filter((part) => !part.context).map((part) => part.id),
      })),
    };
    const figures = await composeBookletFigures({ model, typefaces, icons, style }, views, {
      outDir: figureDir,
    });
    const record = bookletRecord({
      model: rawModel,
      data: { pin },
      figures,
      views,
      publisher: { name: "Architecture Publisher", version: publisher },
    });
    // Stage the files the class needs: house.typ, booklet.typ, shared.json, house.json, model.json, booklet.json.
    // The tokens stage the work's resolved palette, as the edition stages its own: one palette reaches every medium.
    const tokenBytes = stagedTokens(await fs.readFile(HOUSE_FILE), style?.tokens ?? null);
    const houseDigest = sha256(
      Buffer.concat([
        await fs.readFile(BOOKLET_CLASS),
        await fs.readFile(HOUSE_CLASS),
        tokenBytes,
        await fs.readFile(TABLE),
      ]),
    );
    await fs.copyFile(HOUSE_CLASS, path.join(root, "house.typ"));
    await fs.copyFile(BOOKLET_CLASS, path.join(root, "booklet.typ"));
    await fs.copyFile(TABLE, path.join(root, path.basename(TABLE)));
    await fs.writeFile(path.join(root, SHARED.files.tokens), tokenBytes);
    await fs.writeFile(path.join(root, SHARED.files.model), modelBytes);
    await fs.writeFile(path.join(root, "booklet.json"), JSON.stringify(record));
    const roots = [root, await fs.realpath(root)];
    const common = [
      "--root",
      root,
      "--ignore-system-fonts",
      "--ignore-embedded-fonts",
      "--font-path",
      house.root,
      "--font-path",
      path.join(fonts.root, CJK),
      ...(time === null ? [] : ["--creation-timestamp", String(time)]),
    ];
    const env = childEnvironment({ TYPST_PACKAGE_PATH: out, TYPST_PACKAGE_CACHE_PATH: out });
    const entry = path.join(root, "booklet.typ");
    const pdfFile = path.join(out, "booklet.pdf");
    let result;
    try {
      result = await run(
        typst,
        ["compile", ...common, "--pdf-standard", "a-3a,ua-1", entry, pdfFile],
        {
          cwd: root,
          env,
          maxBuffer: 64 * 1024 * 1024,
          timeout: 600_000,
        },
      );
    } catch (error) {
      const failure = /** @type {any} */ (error);
      if (typeof failure.stderr !== "string") throw error;
      const problems = typstProblems(failure.stderr, roots, "booklet");
      if (problems.length)
        refuse(problems[0].code, "Typst did not typeset the booklet cleanly.", problems);
      throw error;
    }
    const problems = typstProblems(result.stderr, roots, "booklet");
    if (problems.length)
      refuse(problems[0].code, "Typst did not typeset the booklet cleanly.", problems);
    // Query the page count using the shared end label that the house class sets.
    const pagesResult = await run(
      typst,
      [
        "eval",
        `query(<${SHARED.labels.end}>).first().location().page()`,
        "--in",
        entry,
        ...common,
        "--format",
        "json",
      ],
      { cwd: root, env, maxBuffer: 1024 * 1024, timeout: 60_000 },
    ).catch(() => ({ stdout: "0" }));
    const pages = JSON.parse(pagesResult.stdout) ?? 0;
    return {
      pdf: await fs.readFile(pdfFile),
      pages,
      typst: version,
      house: houseDigest,
    };
  } finally {
    await fs.rm(root, { recursive: true, force: true });
    await fs.rm(out, { recursive: true, force: true });
  }
}
