import { blobsAt, ownershipAt } from "./bind.mjs";
import { readGit, releaseOf } from "./git.mjs";
import { historyAt } from "./history.mjs";

/**
 * Each component's owned files at a commit with the blob and bytes of each, resolved from the model's claims
 * through the scope's ownership there; a claim that owns no file at the commit owns none there.
 * @param {any} model
 * @param {string} root
 * @param {string} commit
 * @returns {Map<string, Map<string, { oid: string, bytes: number }>>}
 */
function ownedAt(model, root, commit) {
  const { owners, winning } = ownershipAt(model, root, commit);
  const objects = blobsAt(root, commit, [...winning.keys()]);
  /** @type {Map<string, Map<string, { oid: string, bytes: number }>>} */
  const owned = new Map();
  for (const [file, claim] of winning) {
    const id = /** @type {{ component: string }} */ (owners.get(claim)).component;
    if (!owned.has(id)) owned.set(id, new Map());
    owned.get(id)?.set(file, /** @type {{ oid: string, bytes: number }} */ (objects.get(file)));
  }
  return owned;
}

/**
 * The whole tree's changed files between two commits, split into the files a part owns at either pin and the rest,
 * grouped by top-level directory; a file at the repository's root stands in the group `/`.
 * @param {string} root
 * @param {string} earlier
 * @param {string} later
 * @param {Set<string>} owned every file owned by a part at either pin
 * @returns {WholeTree}
 */
function wholeTreeBetween(root, earlier, later, owned) {
  const diff = readGit(root, [
    "diff-tree",
    "-r",
    "--no-renames",
    "--name-status",
    "-z",
    earlier,
    later,
  ]);
  if (diff.status !== 0) {
    throw new Error(`change_whole_tree_unreadable: ${diff.stderr.toString("utf8").trim()}`);
  }
  const fields = diff.stdout.toString("utf8").split("\0").filter(Boolean);
  const unowned = new Map();
  let changed = 0;
  let ownedChanged = 0;
  for (let index = 0; index < fields.length; index += 2) {
    const path = fields[index + 1];
    changed += 1;
    if (owned.has(path)) {
      ownedChanged += 1;
      continue;
    }
    const at = path.indexOf("/");
    const directory = at < 0 ? "/" : path.slice(0, at + 1);
    unowned.set(directory, (unowned.get(directory) ?? 0) + 1);
  }
  const groups = [...unowned.entries()]
    .map(([directory, files]) => ({ directory, files }))
    .sort(
      (a, b) =>
        b.files - a.files || (a.directory < b.directory ? -1 : a.directory > b.directory ? 1 : 0),
    );
  return { changed, owned: ownedChanged, unowned: changed - ownedChanged, groups };
}

/**
 * The history page's releases and the change page's change from one read of the history. The change compares
 * the pin's commit with the newest release reachable from it whose commit is not the pin's, in the history
 * page's order. At each pin the model's claims resolve to the files each part owns there; a file at both pins
 * with one blob is kept, with another altered, only at the pin added and only at the earlier pin removed. A
 * part's bytes at a pin are its owned files' bytes there. No earlier release gives no change.
 *
 * @typedef {{ id: string, bytesBefore: number, bytesAfter: number, kept: number, altered: number, added: number,
 *   removed: number }} PartChange
 * @typedef {{ directory: string, files: number }} UnownedGroup
 * @typedef {{ changed: number, owned: number, unowned: number, groups: UnownedGroup[] }} WholeTree
 * @typedef {{ earlier: { name: string, commit: string }, later: { release: string | null, commit: string },
 *   parts: PartChange[], wholeTree: WholeTree }} Change
 * @param {any} model the validated model
 * @param {string} root the repository checkout
 * @param {string} pinned the pin's commit
 * @returns {{ history: { releases: any[] }, change: Change | null }}
 */
export function pagesAt(model, root, pinned) {
  const history = historyAt(root, pinned);
  const earlier = [...history.releases].reverse().find(({ commit }) => commit !== pinned) ?? null;
  if (!earlier) return { history, change: null };
  const before = ownedAt(model, root, earlier.commit);
  const after = ownedAt(model, root, pinned);
  /** @type {PartChange[]} */
  const parts = [];
  for (const component of model.components) {
    const was = before.get(component.id) ?? new Map();
    const is = after.get(component.id) ?? new Map();
    if (!was.size && !is.size) continue;
    let [kept, altered, added, removed, bytesBefore, bytesAfter] = [0, 0, 0, 0, 0, 0];
    for (const [file, object] of was) {
      bytesBefore += object.bytes;
      const now = is.get(file);
      if (!now) removed += 1;
      else if (now.oid === object.oid) kept += 1;
      else altered += 1;
    }
    for (const [file, object] of is) {
      bytesAfter += object.bytes;
      if (!was.has(file)) added += 1;
    }
    parts.push({ id: component.id, bytesBefore, bytesAfter, kept, altered, added, removed });
  }
  const owned = new Set();
  for (const files of before.values()) for (const file of files.keys()) owned.add(file);
  for (const files of after.values()) for (const file of files.keys()) owned.add(file);
  return {
    history,
    change: {
      earlier: { name: earlier.name, commit: earlier.commit },
      later: { release: releaseOf(root, pinned), commit: pinned },
      parts,
      wholeTree: wholeTreeBetween(root, earlier.commit, pinned, owned),
    },
  };
}
