import assert from "node:assert/strict";
import test from "node:test";
import { changeAt } from "../src/sources/change.mjs";
import { changeModel, changeRepository } from "./fixtures/change.mjs";
import { repository } from "./fixtures/repository.mjs";

// The change between two pins: the pin's commit and the newest release reachable from it whose commit is not the
// pin's; each part's owned files at both pins kept, altered, added or removed, with its bytes at each pin.

test("the pin's release is compared with the release before it", async (t) => {
  const { root, second } = await changeRepository(t);
  const change = changeAt(changeModel(), root, second);
  assert.equal(change.earlier.name, "v0.1.0");
  assert.equal(change.later.release, "v0.2.0");
  assert.deepEqual(change.parts, [
    { id: "a", bytesBefore: 6, bytesAfter: 4, kept: 1, altered: 1, added: 0, removed: 1 },
    { id: "b", bytesBefore: 7, bytesAfter: 7, kept: 1, altered: 0, added: 0, removed: 0 },
    { id: "c", bytesBefore: 0, bytesAfter: 4, kept: 0, altered: 0, added: 1, removed: 0 },
  ]);
});

test("an untagged pin is compared with the newest release reachable from it, named by its short revision", async (t) => {
  const { root, tip } = await changeRepository(t);
  const change = changeAt(changeModel(), root, tip);
  assert.equal(change.earlier.name, "v0.2.0");
  assert.equal(change.later.release, null);
  assert.equal(change.later.commit, tip);
  assert.deepEqual(change.parts, [
    { id: "a", bytesBefore: 4, bytesAfter: 4, kept: 2, altered: 0, added: 0, removed: 0 },
    { id: "b", bytesBefore: 7, bytesAfter: 11, kept: 0, altered: 1, added: 0, removed: 0 },
    { id: "c", bytesBefore: 4, bytesAfter: 4, kept: 1, altered: 0, added: 0, removed: 0 },
  ]);
});

test("no release before the pin gives none", async (t) => {
  const { root, first } = await changeRepository(t);
  assert.equal(changeAt(changeModel(), root, first), null);
});

test("a repository with no tag gives none", async (t) => {
  const { root, revision } = await repository(t);
  assert.equal(changeAt(changeModel(), root, revision), null);
});
