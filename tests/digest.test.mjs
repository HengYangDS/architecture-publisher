import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { digestTree } from "../src/digest.mjs";

test("a directory's files are hashed in path order, and an entry that is neither a file nor a directory is refused", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-digest-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, "b.txt"), "two");
  await fs.writeFile(path.join(root, "a.txt"), "one");
  const tree = await digestTree(root);
  assert.deepEqual(
    tree.map(({ path: at, bytes }) => [at, bytes]),
    [
      ["a.txt", 3],
      ["b.txt", 3],
    ],
  );
  assert.ok(tree.every(({ sha256 }) => /^[0-9a-f]{64}$/u.test(sha256)));
  await fs.symlink("missing", path.join(root, "dangling"));
  await assert.rejects(digestTree(root), (error) => error.code === "delivery_entry_invalid");
});

test("a nested directory is walked and its files hashed at their paths", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-digest-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, "sub", "deep"), { recursive: true });
  await fs.writeFile(path.join(root, "sub", "deep", "x.txt"), "x");
  assert.deepEqual(
    (await digestTree(root)).map(({ path: at, bytes }) => [at, bytes]),
    [["sub/deep/x.txt", 1]],
  );
});
