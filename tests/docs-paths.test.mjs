import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";

// The docs-paths check: every repository path a document names in inline code exists in the checkout, or stands in
// the declared list of records with its reason. This runs the check on a small tree of its own, and on the
// repository's own documents.

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, "..");
const TOOL = path.join(root, "tools/docs/paths.mjs");

const check = (dir) =>
  run(process.execPath, [TOOL, "--check", "--root", dir], { encoding: "utf8" }).then(
    () => ({ code: 0, out: "", err: "" }),
    (error) => ({ code: error.code, out: String(error.stdout), err: String(error.stderr) }),
  );

/** A tree holding the files given, each with its content; and the policy, when given. */
async function tree(files, allow) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-docs-paths-"));
  for (const [file, content] of Object.entries(files)) {
    await fs.mkdir(path.dirname(path.join(dir, file)), { recursive: true });
    await fs.writeFile(path.join(dir, file), content);
  }
  if (allow) {
    const policy = path.join(dir, ".config/checks/docs-paths/policy.toml");
    await fs.mkdir(path.dirname(policy), { recursive: true });
    const entry = (e) =>
      `[[allow]]\nfile = ${JSON.stringify(e.file)}\npath = ${JSON.stringify(e.path)}\nreason = ${JSON.stringify(e.reason)}\n`;
    await fs.writeFile(policy, allow.map(entry).join("\n"));
  }
  return dir;
}

test("the repository's own documents name only paths the checkout holds or declares with a reason", async () => {
  const result = await check(root);
  assert.equal(result.code, 0, result.err);
  assert.equal(result.err, "");
});

test("a document naming a path the checkout lacks is refused by document and path", async () => {
  const dir = await tree({
    "src/held.mjs": "",
    "docs/a.md":
      "Held `src/held.mjs`, a glob `tests/**/*.test.mjs` when one matches, gone `src/gone.mjs`.",
    "tests/one.test.mjs": "",
  });
  try {
    const result = await check(dir);
    assert.equal(result.code, 1);
    assert.deepEqual(result.err.split("\n").filter(Boolean), [
      "docs_path_missing: docs/a.md: src/gone.mjs",
    ]);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a glob that matches no file, and a path named twice, give one finding", async () => {
  const dir = await tree({
    "docs/a.md":
      "No match `tests/*.test.mjs`, and twice `src/gone.mjs` here and `src/gone.mjs` there.",
  });
  try {
    const result = await check(dir);
    assert.equal(result.code, 1);
    assert.deepEqual(result.err.split("\n").filter(Boolean), [
      "docs_path_missing: docs/a.md: tests/*.test.mjs",
      "docs_path_missing: docs/a.md: src/gone.mjs",
    ]);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("an allowance permits its missing path, and an allowance whose path exists is refused as unused", async () => {
  const allow = [
    { file: "docs/a.md", path: "src/gone.mjs", reason: "removed on its date" },
    { file: "docs/a.md", path: "src/held.mjs", reason: "held, so never missing" },
  ];
  const dir = await tree(
    { "src/held.mjs": "", "docs/a.md": "Gone `src/gone.mjs`, held `src/held.mjs`." },
    allow,
  );
  try {
    const result = await check(dir);
    assert.equal(result.code, 1);
    assert.deepEqual(result.err.split("\n").filter(Boolean), [
      "docs_path_allowance_unused: docs/a.md: src/held.mjs",
    ]);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("an allowance without its reason is refused", async () => {
  const dir = await tree({ "docs/a.md": "Gone `src/gone.mjs`." }, [
    { file: "docs/a.md", path: "src/gone.mjs", reason: "" },
  ]);
  try {
    const result = await check(dir);
    assert.equal(result.code, 1);
    assert.match(result.err, /docs_path_allowance_incomplete:/u);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("placeholders, prose, files outside the scanned pages and the changelog are not repository paths", async () => {
  const dir = await tree({
    "docs/a.md": [
      "A placeholder `src/<tool>/x.mjs` and `src/{id}.mjs`, and a bare word `edition-plates`.",
      "A path with a space `src/a b.mjs` and an ellipsis `src/.../x.mjs`.",
      "",
    ].join("\n"),
    "CHANGELOG.md": "An old path `src/gone.mjs`.",
    "openspec/changes/c/design.md": "A path in a change `src/gone.mjs`.",
    "tools/notes.md": "A path outside docs `src/gone.mjs`.",
  });
  try {
    const result = await check(dir);
    assert.equal(result.code, 0, result.err);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
