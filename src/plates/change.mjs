/**
 * The change between two pins page's record: the pin and the release before it, one row for each part that owns a
 * file at either pin with its bytes at the two pins and the counts of its files kept, altered, added and removed,
 * drawn from the checkout's two pins alone. No checkout, no earlier release or no part owning a file gives no
 * page.
 */

import { shortRevision } from "../names.mjs";
import { kbText } from "./sizes.mjs";

/**
 * @typedef {{ name: string, bytesText: string, countsText: string }} ChangeRow
 * @typedef {{ title: string, lead: string, rows: ChangeRow[] }} Change
 */

/**
 * @param {any} model the validated model
 * @param {import("../sources/change.mjs").Change | null | undefined} change the change read at the pin, or none
 * @param {import("./change-words.mjs").ChangeWords} words
 * @returns {Change | null}
 */
export function changeOf(model, change, words) {
  if (!change || !change.parts.length) return null;
  const labelOf = (/** @type {string} */ id) =>
    /** @type {string} */ (
      model.components.find((/** @type {any} */ one) => one.id === id)?.label ?? id
    );
  return {
    title: words.title,
    lead: words.lead(
      change.earlier.name,
      change.later.release ?? shortRevision(change.later.commit),
    ),
    rows: change.parts.map((/** @type {any} */ part) => ({
      name: labelOf(part.id),
      bytesText: `${kbText(part.bytesBefore)} → ${kbText(part.bytesAfter)} KB`,
      countsText: [
        words.kept(part.kept),
        words.altered(part.altered),
        words.added(part.added),
        words.removed(part.removed),
      ].join(" · "),
    })),
  };
}
