import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { platesRecord } from "../../src/plates/record.mjs";
import { childEnvironment } from "../../src/environment.mjs";
import { HOUSE, HOUSE_REGION } from "../../src/house.mjs";
import { loadIcons } from "../../src/icons.mjs";
import { CJK, STAGED, stage } from "../../src/overview/typeset.mjs";
import { validateModel } from "../../src/model/load.mjs";
import { readingFigures } from "../../src/poster/specimen.mjs";
import { loadTypefaces } from "../../src/poster/text.mjs";
import { verifySupply } from "../../src/supply.mjs";
import { minimalModel } from "./models.mjs";
import { recordFacts } from "./record-facts.mjs";
import { HOUSE_TOKENS, typefaces } from "./strips.mjs";

const run = promisify(execFile);
const icons = await loadIcons();
const REVISION = "a".repeat(40);
const SHAPES =
  '<svg xmlns="http://www.w3.org/2000/svg" width="2256" height="1071" viewBox="0 0 2256 1071">' +
  '<rect x="20" y="20" width="300" height="80" rx="8" fill="#fbfaf6" stroke="#d6d1c4"/></svg>';

/** Where a plate's figure stands: the house's region, with the paper its edge hangs in, so its frame is the body's. */
export const STANDS = {
  region: HOUSE_REGION,
  hang: {
    x: HOUSE.plates.grid.hang.x * HOUSE.plate.pixelsPerPoint,
    y: HOUSE.plates.grid.hang.y * HOUSE.plate.pixelsPerPoint,
  },
};

/**
 * A plate as the engine draws one, of the components it shows: a card's shape and one run a component, each wide
 * enough for any short name, so that no typeface is loaded to measure it.
 * @param {number} page
 * @param {readonly string[]} [components] the ids of the components the plate draws
 */
export function plateOf(page, components = ["a"]) {
  return {
    page,
    views: [`view-${page}`],
    width: 2256,
    height: 1071,
    ...STANDS,
    reading: "none",
    title: `View ${page}`,
    question: `What does view ${page} show?`,
    svg: SHAPES,
    runs: components.map((component, index) => ({
      text: component,
      x: 40,
      baseline: 60 + 30 * index,
      size: 18,
      weight: 600,
      color: "#29372f",
      width: 900,
      component,
    })),
    legend: [{ label: "component", shape: "boundary" }],
    lines: [],
    report: { parts: [], labels: [], paths: [] },
  };
}

/** The reading page's figures of a test's model and plates, measured in the given typefaces and the tokens' or house's. */
const figuresOf = (
  /** @type {{ model: any, plates?: any[], tokens?: any }} */ input,
  /** @type {any} */ measured,
) =>
  readingFigures(
    {
      model: input.model,
      typefaces: measured,
      icons,
      style: { tokens: input.tokens ?? HOUSE_TOKENS },
    },
    input.plates ?? [],
  );

/** The reading page's figures of a test's model and plates, measured in the house's typefaces. */
const readingOf = (/** @type {{ model: any, plates?: any[], tokens?: any }} */ input) =>
  figuresOf(input, typefaces);

/** The reading page's figures measured in the faces the edition's tokens name, as a build measures them. */
const readingFor = async (/** @type {{ model: any, plates?: any[], tokens?: any }} */ input) => {
  const faces = input.tokens?.style?.faces;
  const measured = faces
    ? await loadTypefaces(faces, input.tokens.style.page?.titleWeight ?? 400)
    : typefaces;
  return figuresOf(input, measured);
};

/** The reading page's specimen, as `typesetPlates` is handed it. */
export const specimenOf = (/** @type {{ model: any, plates?: any[], tokens?: any }} */ input) =>
  readingOf(input).specimen;

/**
 * The record of a model's plates as a build writes it, of the plates given; `reading` overrides the reading page's
 * figures where a caller measured them in the edition's own faces.
 * @param {{ model: any, plates?: any[], facts?: ReturnType<typeof recordFacts>, overview?: boolean,
 *   unverified?: Parameters<typeof platesRecord>[0]["unverified"], views?: any[], tokens?: any,
 *   reading?: any, history?: any, change?: any }} input
 */
export const recordOf = ({
  model,
  plates = [],
  facts = recordFacts({ date: "2026-11-06" }),
  overview = Boolean(model.overview),
  unverified,
  views,
  tokens,
  reading,
  history,
  change,
}) =>
  platesRecord({
    model,
    plates,
    icons,
    facts,
    reading: reading ?? readingOf({ model, plates, tokens }),
    publisher: "0.10.1",
    typst: "0.15.1",
    overview,
    page: `${model.id}.html`,
    time: 1793918078,
    ...(views ? { views } : {}),
    ...(unverified ? { unverified } : {}),
    ...(history ? { history } : {}),
    ...(change ? { change } : {}),
  });

/** A work of six parts in the language given, one drawn by no plate, with a repository, editors and a license. */
export const work = (/** @type {string} */ locale) =>
  validateModel(
    minimalModel({
      locale,
      components: ["a", "b", "c", "d", "e", "f"].map((id) => ({
        id,
        label: id.toUpperCase(),
      })),
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
      editors: [{ name: "Yang HENG" }],
      license: "MIT",
    }),
  );

/** The facts a plate's title block and foot are written from: a commit's date and its release. */
export const FACTS = recordFacts({ date: "2026-11-28", release: "v0.13.0" });

/**
 * What the plates' pages set, read back from Typst: the number of pages, each outlined page by its label, every
 * text box with the page it stands on and the place of the box that holds it, every link with where it leads (a
 * page, a label or an address), the rules over the blocks of the contents' first page, and the rule under the
 * last item of each half of a list, the contents' and the index's.
 */
export const SET = `(
  pages: query(<archpub-end>).first().location().page(),
  outlined: query(heading.where(outlined: true)).map(it => (str(it.label), it.location().page())),
  boxes: query(<archpub-box>).map(it => (page: it.location().page(), left: it.location().position().x.pt(),
    top: it.location().position().y.pt(), ..it.value)),
  links: query(link).map(it => (page: it.location().page(),
    to: if type(it.dest) == label { str(it.dest) } else if type(it.dest) == location { it.dest.page() } else { it.dest })),
  rules: query(<archpub-front-rule>).map(it => (page: it.location().page(), left: it.location().position().x.pt(),
    top: it.location().position().y.pt(), length: repr(it.length))),
  ends: query(<archpub-list-end>).map(it => (page: it.location().page(), left: it.location().position().x.pt(),
    top: it.location().position().y.pt(), length: repr(it.length))),
)`;

/**
 * Stage a model's plates as the publisher typesets it, the overview drawn from its statement where the model
 * states one, and evaluate an expression of the typeset document: what the house class records, read back from
 * Typst. A page the class refuses rejects with Typst's own words in `stderr`.
 * @param {import("node:test").TestContext} t
 * @param {Parameters<typeof recordOf>[0] & { tokens?: any, record?: any }} input
 * @param {string} expression a Typst expression, such as `query(<archpub-box>).map(it => it.value)`
 */
export async function evalPlates(t, input, expression) {
  const staged = await stage(Buffer.from(JSON.stringify(input.model)), input.tokens ?? null);
  t.after(() => fs.rm(staged.root, { recursive: true, force: true }));
  const own = path.join(staged.root, STAGED);
  const reading = await readingFor(input);
  const record = input.record ?? recordOf({ ...input, reading });
  await fs.writeFile(path.join(own, "plates.json"), JSON.stringify(record));
  await fs.mkdir(path.join(own, "plates"));
  for (const plate of input.plates ?? [])
    await fs.writeFile(
      path.join(own, "plates", `${String(plate.page).padStart(2, "0")}.svg`),
      plate.svg,
    );
  await fs.writeFile(path.join(own, "plates", "specimen.svg"), reading.specimen.svg);
  const entry = path.join(own, "plates.typ");
  await fs.writeFile(
    entry,
    [
      '#import "house.typ": plates',
      '#import "drawn.typ": drawn',
      '#let r = json("plates.json")',
      '#let stated = json("model.json").at("overview", default: none)',
      "#let numbers = r.plates.map(p => p.views.map(v => (v, p.number))).sum(default: ()).to-dict()",
      "#plates(r, overview: if stated == none { none } else { drawn(stated, written-from: r.words.writtenFrom, plates: numbers) })",
      "",
    ].join("\n"),
  );
  const [house, fonts] = await Promise.all([verifySupply("house"), verifySupply("fonts")]);
  const { stdout } = await run(
    "typst",
    [
      "eval",
      expression,
      "--in",
      entry,
      "--root",
      staged.root,
      "--ignore-system-fonts",
      "--ignore-embedded-fonts",
      "--font-path",
      house.root,
      "--font-path",
      path.join(fonts.root, CJK),
      "--input",
      "plates=true",
      "--input",
      `revision=${REVISION}`,
      "--input",
      "date=2026-11-06",
      "--format",
      "json",
    ],
    { cwd: staged.root, env: childEnvironment({}), maxBuffer: 64 * 1024 * 1024, timeout: 100_000 },
  );
  return JSON.parse(stdout);
}
