/**
 * The change between two pins page's record: the pin and the release before it, the parts that changed ordered
 * first, and the whole tree's changed files closed as owned plus unowned. Drawn from the checkout's two pins alone.
 * No checkout, no earlier release or no part owning a file gives no page.
 */

import { shortRevision } from "../names.mjs";
import { signedBytes } from "./carrier-rules.mjs";
import { kbText } from "./sizes.mjs";

/**
 * @typedef {{ name: string, bytesText: string, deltaText: string, countsText: string }} ChangeRow
 * @typedef {{
 *   title: string, lead: string, question: string, answer: string,
 *   rows: ChangeRow[], unchangedText: string | null, account: string | null,
 * }} Change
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
  const indexed = change.parts.map((/** @type {any} */ part, order) => ({ ...part, order }));
  const moved = (/** @type {any} */ part) => part.altered + part.added + part.removed;
  const changed = indexed
    .filter((part) => moved(part) > 0)
    .sort(
      (a, b) =>
        moved(b) - moved(a) ||
        Math.abs(b.bytesAfter - b.bytesBefore) - Math.abs(a.bytesAfter - a.bytesBefore) ||
        a.order - b.order,
    );
  const unchanged = indexed.filter((part) => moved(part) === 0);
  const sums = changed.reduce(
    (total, part) => ({
      kept: total.kept + part.kept,
      altered: total.altered + part.altered,
      added: total.added + part.added,
      removed: total.removed + part.removed,
    }),
    { kept: 0, altered: 0, added: 0, removed: 0 },
  );
  const unchangedKept = unchanged.reduce((total, part) => total + part.kept, 0);
  const unchangedNames = unchanged.map((part) => labelOf(part.id));
  const whole = change.wholeTree ?? null;
  return {
    title: words.title,
    lead: words.lead(
      change.earlier.name,
      change.later.release ?? shortRevision(change.later.commit),
    ),
    question: words.question,
    answer: words.answer({
      parts: indexed.length,
      changedParts: changed.length,
      kept: sums.kept,
      altered: sums.altered,
      added: sums.added,
      removed: sums.removed,
    }),
    rows: changed.map((part) => ({
      name: labelOf(part.id),
      bytesText: `${kbText(part.bytesBefore)} → ${kbText(part.bytesAfter)} KB`,
      deltaText: signedBytes(part.bytesAfter - part.bytesBefore),
      countsText: [
        words.kept(part.kept),
        words.altered(part.altered),
        words.added(part.added),
        words.removed(part.removed),
      ].join(" · "),
    })),
    unchangedText:
      unchanged.length > 0
        ? words.unchanged(unchanged.length, unchangedKept, unchangedNames.join(", "))
        : null,
    account: whole
      ? words.account(
          whole.changed,
          whole.owned,
          whole.unowned,
          whole.groups.map((group) => `${group.directory} ${group.files}`).join(", "),
        )
      : null,
  };
}
