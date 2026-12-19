import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { commitDate, commitTime, releaseOf } from "../src/sources/git.mjs";
import { scopeAt } from "../src/sources/scope.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { repository } from "./fixtures/repository.mjs";

/** A commit git cannot resolve, as a full object name of zeros. */
const missing = "0".repeat(40);

test("a date, time or release git cannot read is refused, and a commit with no tag names no release", async (t) => {
  const { root, revision } = await repository(t);
  assert.throws(
    () => commitDate(root, missing),
    (error) => error.code === "source_read_failed",
  );
  assert.throws(
    () => commitTime(root, missing),
    (error) => error.code === "source_read_failed",
  );
  assert.equal(releaseOf(root, missing), null);
  // A commit that exists and carries no tag is read with no release.
  assert.equal(releaseOf(root, revision), null);
});

test("a scope at a commit git cannot read is refused", async (t) => {
  const { root } = await repository(t);
  const model = validateModel(
    minimalModel({
      coverage: { include: ["src/"] },
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    }),
  );
  assert.throws(
    () => scopeAt(model, root, missing),
    (error) => error.code === "source_read_failed",
  );
});

test("a declared file is compared by its own path", async (t) => {
  const { root, revision } = await repository(t);
  const model = validateModel(
    minimalModel({
      coverage: { include: ["src/main.mjs"] },
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    }),
  );
  const { scope } = scopeAt(model, root, revision);
  assert.deepEqual(
    scope.map(([file]) => file),
    ["src/main.mjs"],
  );
});

test("overlapping includes that hold a file are not reported as matching none", async (t) => {
  const { root, revision } = await repository(t);
  const model = validateModel(
    minimalModel({
      coverage: { include: ["src/", "src/main.mjs"] },
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    }),
  );
  const { scope, unmatched } = scopeAt(model, root, revision);
  assert.deepEqual(unmatched, []);
  assert.deepEqual(
    scope.map(([file]) => file),
    ["src/main.mjs"],
  );
});

test("overlapping exclusions that hold a file are not reported as matching none", async (t) => {
  const { root, revision } = await repository(t);
  const model = validateModel(
    minimalModel({
      coverage: {
        include: ["src/"],
        exclude: [
          { path: "src/main.mjs", reason: "One file." },
          { path: "src/m*", reason: "A glob over it." },
        ],
      },
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    }),
  );
  const { scope, excluded, unmatched } = scopeAt(model, root, revision);
  assert.deepEqual(unmatched, []);
  assert.deepEqual(scope, []);
  assert.deepEqual(
    excluded.map(({ files }) => files),
    [1, 0],
  );
});
