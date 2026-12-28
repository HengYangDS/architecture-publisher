import assert from "node:assert/strict";
import test from "node:test";
import { historyAt } from "../src/sources/history.mjs";
import {
  branchingHistoryRepository,
  historyRepository,
  nestedTagRepository,
  unrelatedHistoryRepository,
} from "./fixtures/history.mjs";
import { repository } from "./fixtures/repository.mjs";

// The releases reachable from the pin: one release per commit by its highest version, oldest first, each with its
// commit date, the commits since the release before and the files those commits changed.

test("the releases reachable from the pin are one per commit, oldest first, with what each brought", async (t) => {
  const { root, first, second, tip } = await historyRepository(t);
  const { releases } = historyAt(root, tip);
  assert.deepEqual(
    releases.map(({ name, commit, date, commits, files }) => ({
      name,
      commit,
      date,
      commits,
      files,
    })),
    [
      { name: "v0.1.1", commit: first, date: "2026-01-01", commits: 1, files: 2 },
      { name: "v0.2.0", commit: second, date: "2026-01-05", commits: 1, files: 2 },
    ],
  );
  // Oldest first by commit time.
  assert.ok(releases[0].time < releases[1].time);
});

test("every tag reachable from the pin names its commit's date, a lower tag on the same commit included", async (t) => {
  const { root, first, second, tip } = await historyRepository(t);
  const { tags } = historyAt(root, tip);
  assert.deepEqual(tags, {
    "v0.1.0": { commit: first, date: "2026-01-01" },
    "v0.1.1": { commit: first, date: "2026-01-01" },
    "v0.2.0": { commit: second, date: "2026-01-05" },
  });
});

test("a pin before a release lists only the releases reachable from it", async (t) => {
  const { root, first } = await historyRepository(t);
  const { releases } = historyAt(root, first);
  assert.deepEqual(
    releases.map(({ name, commit }) => ({ name, commit })),
    [{ name: "v0.1.1", commit: first }],
  );
});

test("a repository with no tag reachable has no release", async (t) => {
  const { root, revision } = await repository(t);
  assert.deepEqual(historyAt(root, revision), { releases: [], tags: {} });
});

test("a release on another line counts from its common ancestor with the release before", async (t) => {
  const { root, branch, tip } = await branchingHistoryRepository(t);
  const { releases } = historyAt(root, tip);
  assert.deepEqual(
    releases.map(({ name, commit, commits, files }) => ({ name, commit, commits, files })),
    [
      { name: "v0.1.0", commit: releases[0].commit, commits: 1, files: 1 },
      { name: "v0.2.0", commit: releases[1].commit, commits: 1, files: 2 },
      { name: "v0.3.0", commit: branch, commits: 1, files: 1 },
    ],
  );
});

test("a tag pointing at another tag names the release of the commit it peels to", async (t) => {
  const { root, first } = await nestedTagRepository(t);
  const { releases } = historyAt(root, first);
  assert.deepEqual(
    releases.map(({ name, commit }) => ({ name, commit })),
    [{ name: "v0.2.0", commit: first }],
  );
});

test("a release with no common ancestor with the release before counts from its own start", async (t) => {
  const { root, orphan, tip } = await unrelatedHistoryRepository(t);
  const { releases } = historyAt(root, tip);
  assert.deepEqual(
    releases.map(({ name, commit, commits, files }) => ({ name, commit, commits, files })),
    [
      { name: "v0.1.0", commit: releases[0].commit, commits: 1, files: 1 },
      { name: "v0.4.0", commit: orphan, commits: 1, files: 3 },
    ],
  );
});
