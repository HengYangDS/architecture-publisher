/**
 * The change between two pins page's record: the cards the model author states in the author's order, each with
 * its name, title, why, what and the labels of the parts it names; and the previous release read from the checkout.
 * A part id naming no component refuses the build; a model that states no changes, or a pin with no earlier
 * release, gives no page.
 */

import { refuse } from "../refusal.mjs";

/**
 * @typedef {{ name: string, title: string, why: string, what: string, parts: string[] }} ChangeCard
 * @typedef {{
 *   title: string, question: string, answer: string, cards: ChangeCard[],
 *   labels: Readonly<{ why: string, what: string, parts: string }>,
 * }} Change
 */

/**
 * @param {any} model the validated model
 * @param {{ earlier: { name: string } } | null | undefined} change the change read at the pin, or none
 * @param {import("./change-words.mjs").ChangeWords} words
 * @returns {Change | null}
 */
export function changeOf(model, change, words) {
  const stated = model.changes ?? [];
  if (!stated.length) return null;
  const labels = new Map(
    model.components.map((/** @type {any} */ component) => [component.id, component.label]),
  );
  const cards = stated.map((/** @type {any} */ card) => {
    const parts = /** @type {string[]} */ (card.parts ?? []);
    for (const id of parts) {
      if (!labels.has(id))
        refuse(
          "model_changes_part_unknown",
          `The change "${card.name}" names ${id}, which is no component the model declares.`,
        );
    }
    return {
      name: card.name,
      title: card.title,
      why: card.why,
      what: card.what,
      parts: parts.map((/** @type {string} */ id) => /** @type {string} */ (labels.get(id))),
    };
  });
  if (!change) return null;
  return {
    title: words.title,
    question: words.question,
    answer: words.answer({ changes: cards.length, earlier: change.earlier.name }),
    cards,
    labels: { why: words.why, what: words.what, parts: words.parts },
  };
}
