import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, version as esbuildVersion } from "esbuild";
import { say } from "../presentation.mjs";
import { includedPackages } from "./notices.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** Refuse a path any of whose existing components is a symbolic link. */
async function noSymlinkAncestors(file) {
  const absolute = path.resolve(file);
  let current = path.parse(absolute).root;
  for (const part of absolute.slice(current.length).split(path.sep)) {
    current = path.join(current, part);
    if ((await fs.lstat(current)).isSymbolicLink()) throw Error("likec4_supply_symlink_forbidden");
  }
}
const requireBanner = [
  "import { createRequire as __archpubCreateRequire, builtinModules as __archpubBuiltinModules } from 'node:module';",
  "const __archpubNodeRequire = __archpubCreateRequire(import.meta.url);",
  "const __archpubAllowed = new Set(__archpubBuiltinModules.map((name) => name.replace(/^node:/, '')));",
  "const require = (name) => { if (!__archpubAllowed.has(name.replace(/^node:/, ''))) throw new Error('external_dependency_denied:' + name); return __archpubNodeRequire(name); };",
].join("\n");

/**
 * The Node builtins the bundle imports, sorted; a bundle that imports anything else is refused, since the banner's
 * require admits builtins alone. LikeC4 1.61 imports nothing else; the Yarn `pnpapi` that earlier releases required is
 * gone. The supply's manifest records the builtins, so a move that adds one shows in its review.
 */
function builtinsOf(metafile) {
  const builtins = new Set(builtinModules.map((name) => name.replace(/^node:/u, "")));
  const external = Object.values(metafile.outputs).flatMap(({ imports }) =>
    imports
      .filter(({ external: selected }) => selected)
      .map(({ path: name }) => name.replace(/^node:/u, "")),
  );
  if (external.some((name) => !builtins.has(name)))
    throw Error("likec4_supply_external_import_changed");
  return [...new Set(external)].sort();
}

/** Build reproducible candidate bytes; this does not admit or publish the supply. */
export async function buildLikeC4Supply() {
  const parserPackage = JSON.parse(
    await fs.readFile(
      path.join(root, "node_modules/@likec4/language-services/package.json"),
      "utf8",
    ),
  );
  const result = await build({
    absWorkingDir: root,
    entryPoints: ["@likec4/language-services/node"],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    metafile: true,
    logLevel: "silent",
    banner: { js: requireBanner },
  });
  if (result.outputFiles.length !== 1) throw Error("likec4_supply_output_invalid");
  const bundle = Buffer.from(result.outputFiles[0].contents);
  const builtins = builtinsOf(result.metafile);
  const { packages, embedded, notices } = await includedPackages(result.metafile);
  const manifest = {
    schema: "architecture.native-parser-supply/v1",
    parser: { name: parserPackage.name, version: parserPackage.version },
    builder: { name: "esbuild", version: esbuildVersion },
    builtins,
    packages,
    embedded,
    files: [
      { path: "parser.mjs", bytes: bundle.length, sha256: sha(bundle) },
      {
        path: "THIRD-PARTY-NOTICES.txt",
        bytes: notices.length,
        sha256: sha(notices),
      },
    ],
  };
  return { bundle, notices, manifest };
}

async function supplyFiles() {
  const { bundle, notices, manifest } = await buildLikeC4Supply();
  return new Map([
    ["parser.mjs", bundle],
    ["THIRD-PARTY-NOTICES.txt", notices],
    ["supply.json", Buffer.from(JSON.stringify(manifest, null, 2) + "\n")],
  ]);
}

async function verifyDirectory(directory, expected) {
  await noSymlinkAncestors(directory);
  if (!(await fs.lstat(directory)).isDirectory()) throw Error("likec4_supply_directory_invalid");
  const entries = await fs.readdir(directory, { withFileTypes: true });
  if (
    entries.length !== expected.size ||
    entries.some((entry) => !entry.isFile() || entry.isSymbolicLink() || !expected.has(entry.name))
  )
    throw Error("likec4_supply_inventory_drift");
  for (const [name, bytes] of expected)
    if (!(await fs.readFile(path.join(directory, name))).equals(bytes))
      throw Error(`likec4_supply_file_drift:${name}`);
}

/**
 * The files each mode writes before the supply's directory is verified whole: `--write` every file, for an update of
 * the LikeC4 packages; `--parser` only the parser, which the repository ignores, so that generation writes no
 * committed file and a manifest or notices that differ from the locked packages are refused, not rewritten; `--check`
 * none.
 * @type {Record<string, (files: Map<string, Buffer>) => string[]>}
 */
const WRITES = {
  "--write": (files) => [...files.keys()],
  "--parser": () => ["parser.mjs"],
  "--check": () => [],
};

async function main() {
  const mode = process.argv[2];
  if (!Object.hasOwn(WRITES, mode) || process.argv.length !== 3)
    throw Error("usage: likec4.mjs --write|--parser|--check");
  const files = await supplyFiles();
  const destination = path.join(root, "supplies/likec4");
  const written = WRITES[mode](files);
  if (written.length) {
    await fs.mkdir(destination, { recursive: true });
    await noSymlinkAncestors(destination);
    const present = await fs.readdir(destination, { withFileTypes: true });
    if (
      present.some((entry) => !entry.isFile() || entry.isSymbolicLink() || !files.has(entry.name))
    )
      throw Error("likec4_supply_unknown_content");
    for (const name of written)
      await fs.writeFile(path.join(destination, name), /** @type {Buffer} */ (files.get(name)));
  }
  await verifyDirectory(destination, files);
  say(`LikeC4 supply ${mode === "--write" ? "written" : "verified"}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await main();
