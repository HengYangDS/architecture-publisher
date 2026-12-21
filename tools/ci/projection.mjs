import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { parse } from "smol-toml";
import { stringify } from "yaml";
import { say } from "../presentation.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const mode = process.argv[2];
if (process.argv.length !== 3 || !["--check", "--write"].includes(mode))
  throw new Error("ci_projection_mode_required");
const source = ".config/ci/pipeline.cue";
const options = {
  cwd: root,
  encoding: "utf8",
  timeout: 30_000,
  maxBuffer: 2 * 1024 * 1024,
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, CUE_REGISTRY: "none", CUE_EXPERIMENT: "", CUE_DEBUG: "" },
};
const toolchain = parse(await fs.readFile(path.join(root, ".config/mise/config.toml"), "utf8"));
const selected = toolchain.tools?.cue;
if (
  !selected ||
  !execFileSync("cue", ["version"], options).startsWith(`cue version v${selected}\n`)
)
  throw new Error("ci_projection_cue_version_mismatch");
execFileSync("cue", ["fmt", "--check", source], options);
const compiled = JSON.parse(execFileSync("cue", ["export", source, "-e", "compiled"], options));
const outputs = [];
for (const [peer, projection] of Object.entries(compiled)) {
  if (
    !/^[a-z][a-z0-9-]*$/u.test(peer) ||
    !projection ||
    typeof projection.path !== "string" ||
    !/^\.github\/workflows\/[a-z0-9-]+\.yml$/u.test(projection.path) ||
    !projection.document ||
    typeof projection.document !== "object" ||
    Array.isArray(projection.document)
  )
    throw new Error("ci_projection_identity_invalid");
  // The format check resolves overrides by the file's own path, so the projection does too.
  const policy = await resolveConfig(path.join(root, projection.path), {
    config: path.join(root, ".config/checks/prettier/prettier.toml"),
    editorconfig: false,
  });
  const content =
    `# Generated from ${source}. Do not edit.\n\n` +
    (await format(stringify(projection.document), { ...policy, parser: "yaml" }));
  const target = path.join(root, projection.path);
  outputs.push({ peer, target, content });
}
if (!outputs.length || new Set(outputs.map(({ target }) => target)).size !== outputs.length)
  throw new Error("ci_projection_selection_invalid");
if (mode === "--check") {
  for (const { target, content } of outputs)
    if ((await fs.readFile(target, "utf8")) !== content)
      throw new Error(`ci_projection_drift: ${path.relative(root, target)}`);
} else {
  for (const { target, content } of outputs) {
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content);
  }
}
say(`CI projections ${mode === "--check" ? "verified" : "generated"}`);
