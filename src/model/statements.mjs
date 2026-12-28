/**
 * The checks of the optional top-level statements a model author writes: the key nodes of `history`, each
 * `{ name, release, change }` text, and the change cards of `changes`, each `{ name, title, why, what }` text with
 * an optional non-empty list of component ids in `parts`.
 */

import { STATUSES, fieldsOf, leastOf } from "./vocabulary.mjs";

const KEY_NODE = fieldsOf("/properties/history/items");
const CHANGE_CARD = fieldsOf("/properties/changes/items");
const LEAST = Object.freeze({
  history: leastOf("/properties/history"),
  changes: leastOf("/properties/changes"),
});

/**
 * Check an id list: non-empty, each id valid and none repeated.
 * @param {import("./load.mjs").Problems} problems
 * @param {unknown} value
 * @param {string} path
 */
function idList(problems, value, path) {
  if (!Array.isArray(value) || value.length === 0)
    return problems.add(
      "model_references_invalid",
      path,
      "must be a non-empty list of component ids",
    );
  const seen = new Set();
  value.forEach((item, index) => {
    problems.id(item, `${path}/${index}`);
    if (seen.has(item))
      problems.add("model_reference_duplicate", `${path}/${index}`, `repeats component ${item}`);
    seen.add(item);
  });
}

/**
 * @param {import("./load.mjs").Problems} problems
 * @param {any} model the model being checked
 */
export function checkStatements(problems, model) {
  if (model.history !== undefined) {
    if (!Array.isArray(model.history) || model.history.length < LEAST.history)
      problems.add("model_history_invalid", "/history", `list of at least ${LEAST.history}`);
    else
      model.history.forEach((node, index) => {
        const where = `/history/${index}`;
        if (!problems.fields(node, where, KEY_NODE)) return;
        for (const key of ["name", "release", "change"])
          problems.text(node[key], `${where}/${key}`);
      });
  }
  if (model.changes !== undefined) {
    if (!Array.isArray(model.changes) || model.changes.length < LEAST.changes)
      problems.add("model_changes_invalid", "/changes", `list of at least ${LEAST.changes}`);
    else
      model.changes.forEach((change, index) => {
        const where = `/changes/${index}`;
        if (!problems.fields(change, where, CHANGE_CARD)) return;
        for (const key of ["name", "title", "why", "what"])
          problems.text(change[key], `${where}/${key}`);
        if (change.parts !== undefined) idList(problems, change.parts, `${where}/parts`);
      });
  }
}

/**
 * Check a declared status, when the model states one.
 * @param {import("./load.mjs").Problems} problems
 * @param {unknown} value
 * @param {string} path
 */
export function checkStatus(problems, value, path) {
  if (
    value !== undefined &&
    !(/** @type {string[]} */ (STATUSES).includes(/** @type {string} */ (value)))
  )
    problems.add("model_status_invalid", path, `must be one of ${STATUSES.join(", ")}`);
}
