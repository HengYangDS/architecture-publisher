import assert from "node:assert/strict";
import test from "node:test";
import { pagesAt } from "../src/sources/change.mjs";
import { changeModel, changeRepository, spacedChangeRepository } from "./fixtures/change.mjs";
import { historyRepository } from "./fixtures/history.mjs";
import { repository } from "./fixtures/repository.mjs";

// The change between two pins: the pin's commit and the newest release reachable from it whose commit is not the
// pin's; each part's owned files at both pins kept, altered, added or removed, with its bytes at each pin.

test("the pin's release is compared with the release before it", async (t) => {
  const { root, second } = await changeRepository(t);
  const { history, change } = pagesAt(changeModel(), root, second);
  assert.deepEqual(
    history.releases.map(({ name }) => name),
    ["v0.1.0", "v0.2.0"],
  );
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
  const { change } = pagesAt(changeModel(), root, tip);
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
  assert.equal(pagesAt(changeModel(), root, first).change, null);
});

test("a repository with no tag gives none", async (t) => {
  const { root, revision } = await repository(t);
  assert.equal(pagesAt(changeModel(), root, revision).change, null);
});

test("a path with spaces resolves under a directory claim at both pins", async (t) => {
  const { root, second } = await spacedChangeRepository(t);
  const { change } = pagesAt(
    changeModel({
      components: [
        { id: "g", label: "Guides", files: ["docs/"] },
        { id: "s", label: "Sources", files: ["src/"] },
      ],
      relations: [],
    }),
    root,
    second,
  );
  assert.deepEqual(change.parts, [
    { id: "g", bytesBefore: 4, bytesAfter: 4, kept: 0, altered: 1, added: 0, removed: 0 },
    { id: "s", bytesBefore: 2, bytesAfter: 8, kept: 1, altered: 0, added: 1, removed: 0 },
  ]);
});

test("the earlier release is named by its highest version across annotated tags on one commit", async (t) => {
  const { root, second } = await historyRepository(t);
  const model = changeModel({
    components: [{ id: "all", label: "All", files: ["a.txt", "b.txt", "c.txt"] }],
    relations: [],
  });
  const { change } = pagesAt(model, root, second);
  assert.equal(change.earlier.name, "v0.1.1");
  assert.equal(change.later.release, "v0.2.0");
  assert.deepEqual(change.parts, [
    { id: "all", bytesBefore: 8, bytesAfter: 22, kept: 1, altered: 1, added: 1, removed: 0 },
  ]);
});

test("the whole tree accounts for every changed file: owned parts plus unowned groups, root files under /", async (t) => {
  const { root, second, tip } = await changeRepository(t);
  const { change } = pagesAt(changeModel(), root, second);
  assert.deepEqual(change.wholeTree, { changed: 3, owned: 3, unowned: 0, groups: [] });
  // README.md alone changes between v0.2.0 and the untagged tip; a model owning no file leaves it at the root.
  const bare = changeModel({
    components: [{ id: "s", label: "Sources", files: ["src/"] }],
    relations: [],
  });
  const tipChange = pagesAt(bare, root, tip).change;
  assert.deepEqual(tipChange.wholeTree, {
    changed: 1,
    owned: 0,
    unowned: 1,
    groups: [{ directory: "/", files: 1 }],
  });
});

test("unowned files group by their top-level directory and the counts close", async (t) => {
  const { root, second } = await spacedChangeRepository(t);
  const model = changeModel({
    components: [{ id: "d", label: "Docs", files: ["docs/"] }],
    relations: [],
  });
  const { change } = pagesAt(model, root, second);
  assert.deepEqual(change.wholeTree, {
    changed: 2,
    owned: 1,
    unowned: 1,
    groups: [{ directory: "src/", files: 1 }],
  });
  assert.equal(
    change.wholeTree.changed,
    change.wholeTree.owned + change.wholeTree.groups.reduce((sum, group) => sum + group.files, 0),
  );
});
