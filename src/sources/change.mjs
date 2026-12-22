import { refuse } from "../refusal.mjs";
import { ownershipAt } from "./bind.mjs";
import { readGit, releaseOf } from "./git.mjs";
import { historyAt } from "./history.mjs";

/** A Git answer for a name that is a file it can read: the object's id and its size in bytes. */
const BLOB = /^([0-9a-f]+) blob (\d+)$/u;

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
  const files = [...winning.keys()];
  /** @type {Map<string, { oid: string, bytes: number }>} */
  const objects = new Map();
  if (files.length) {
    if (files.some((file) => file.includes("\n")))
      refuse(
        "source_read_failed",
        `Git could not read a path that holds a line break at ${commit}.`,
      );
    const read = readGit(
      root,
      ["cat-file", "--batch-check"],
      `${files.map((file) => `${commit}:${file}`).join("\n")}\n`,
    );
    if (read.status !== 0)
      refuse("source_read_failed", `Git could not read the files at ${commit}.`);
    const answers = read.stdout.toString("utf8").split("\n");
    files.forEach((file, index) => {
      const found = BLOB.exec(answers[index] ?? "");
      if (!found) refuse("source_read_failed", `Git could not read ${file} at ${commit}.`);
      objects.set(file, { oid: /** @type {string} */ (found[1]), bytes: Number(found[2]) });
    });
  }
  /** @type {Map<string, Map<string, { oid: string, bytes: number }>>} */
  const owned = new Map();
  for (const [file, claim] of winning) {
    const id = owners.get(claim)?.component;
    if (id === undefined) continue;
    if (!owned.has(id)) owned.set(id, new Map());
    owned.get(id)?.set(file, /** @type {{ oid: string, bytes: number }} */ (objects.get(file)));
  }
  return owned;
}

/**
 * The change between two pins: the pin's commit and the newest release reachable from it whose commit is not the
 * pin's (the history page's order). At each pin the model's claims resolve to the files each part owns there; a
 * file at both pins with one blob is kept, with another altered, only at the pin added and only at the earlier pin
 * removed. A part's bytes at a pin are its owned files' bytes there. No earlier release gives none.
 *
 * @typedef {{ id: string, bytesBefore: number, bytesAfter: number, kept: number, altered: number, added: number,
 *   removed: number }} PartChange
 * @typedef {{ earlier: { name: string, commit: string }, later: { release: string | null, commit: string },
 *   parts: PartChange[] }} Change
 * @param {any} model the validated model
 * @param {string} root the repository checkout
 * @param {string} pinned the pin's commit
 * @returns {Change | null}
 */
export function changeAt(model, root, pinned) {
  const { releases } = historyAt(root, pinned);
  const earlier = [...releases].reverse().find(({ commit }) => commit !== pinned) ?? null;
  if (!earlier) return null;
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
  return {
    earlier: { name: earlier.name, commit: earlier.commit },
    later: { release: releaseOf(root, pinned), commit: pinned },
    parts,
  };
}
