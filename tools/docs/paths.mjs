// paths.mjs --check [--root <repository>]: every repository path a document names in inline code exists in the
// checkout, or stands in the declared list of records of a path since removed. A path is a backticked token that
// begins with a tracked top-level directory; a token with a placeholder (`<tool>`, `{id}`) is not a path, and a
// token with a glob must match at least one file. Each allowance names its document, its path and why, and an
// allowance whose path the checkout now holds is refused: the list is the closed set of what remains missing.
// The documents scanned are the repository's root pages and the pages under docs/ and skills/; the changelog is left
// out, since each of its entries records a release as it stood then.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "smol-toml";
import { diagnose, say } from "../presentation.mjs";

/** The directories a repository path may begin with: every tracked top-level directory of the repository. */
const ROOTS = Object.freeze([
  "src",
  "tests",
  "tools",
  "renderers",
  "supplies",
  "examples",
  "docs",
  "openspec",
  "skills",
  ".config",
  ".github",
]);
/** The document files the check reads, relative to the repository root. */
const DOCUMENTS = Object.freeze(["*.md", "docs/**/*.md", "skills/**/*.md"]);
/** The record of past releases, which names what stood at each one. */
const CHANGELOG = "CHANGELOG.md";
/** The declared list of path records: each allowance is `{ file, path, reason }`. */
const POLICY = ".config/checks/docs-paths/policy.toml";

const [mode, ...rest] = process.argv.slice(2);
if (mode !== "--check" || !(rest.length === 0 || (rest.length === 2 && rest[0] === "--root")))
  throw new Error("docs_paths_mode_required: run with --check, and --root <repository> or none");
const root = rest.length
  ? path.resolve(rest[1])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Whether a backticked token names a repository path. */
const isPath = (/** @type {string} */ token) =>
  !/[\s<>{}]/u.test(token) &&
  !token.includes("...") &&
  ROOTS.some((dir) => token === dir || token.startsWith(`${dir}/`));

/** Whether the token names something the checkout holds: a path, or a glob that matches at least one file. */
const holds = (/** @type {string} */ token) => {
  if (!token.includes("*")) return fs.existsSync(path.join(root, token));
  try {
    return fs.globSync(token, { cwd: root }).length > 0;
  } catch {
    return false;
  }
};

const policyPath = path.join(root, POLICY);
const policy = fs.existsSync(policyPath)
  ? parse(fs.readFileSync(policyPath, "utf8"))
  : { allow: [] };
/** @type {Array<{ file: string, path: string, reason: string }>} */
const allow = policy.allow ?? [];

const documents = fs
  .globSync(DOCUMENTS, { cwd: root })
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => file !== CHANGELOG)
  .sort();

/** The missing references, each once: `{ file, path }`. */
const missing = [];
const seen = new Set();
for (const file of documents) {
  const lines = fs.readFileSync(path.join(root, file), "utf8").split("\n");
  for (const line of lines) {
    for (const match of line.matchAll(/`([^`\n]+)`/gu)) {
      const token = match[1].trim();
      if (!isPath(token) || holds(token)) continue;
      const key = `${file}\u0000${token}`;
      if (seen.has(key)) continue;
      seen.add(key);
      missing.push({ file, path: token });
    }
  }
}

const allowances = new Set();
const problems = [];
for (const entry of allow) {
  if (!entry?.file || !entry?.path || !entry?.reason)
    problems.push(`docs_path_allowance_incomplete: ${JSON.stringify(entry)}`);
  const key = `${entry.file}\u0000${entry.path}`;
  if (allowances.has(key))
    problems.push(`docs_path_allowance_duplicate: ${entry.file}: ${entry.path}`);
  allowances.add(key);
  if (!seen.has(key)) problems.push(`docs_path_allowance_unused: ${entry.file}: ${entry.path}`);
}
for (const { file, path: token } of missing)
  if (!allowances.has(`${file}\u0000${token}`))
    problems.push(`docs_path_missing: ${file}: ${token}`);

if (problems.length) {
  for (const problem of problems) diagnose(problem);
  process.exitCode = 1;
} else
  say(`document paths verified: ${documents.length} documents, ${missing.length} declared records`);
