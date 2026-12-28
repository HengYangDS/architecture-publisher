/**
 * The history in time page's record: the key nodes the model author states, in the author's order, each with the
 * commit date of its release tag read from the checkout and the change the author names. The nodes are split into
 * three reaches (two when there are six or fewer) of as equal a count as the split allows; the first reach runs
 * left to right, the second right to left, the third left to right. A release not reachable from the pin refuses
 * the build; a model that states no key nodes, or a build without a checkout, gives no page.
 */

import { refuse } from "../refusal.mjs";

/**
 * @typedef {{ name: string, date: string, change: string }} KeyNode
 * @typedef {{ direction: "right" | "left", from: string, to: string, nodes: KeyNode[] }} Reach
 * @typedef {{ title: string, question: string, answer: string, reaches: Reach[],
 *   legend: ReadonlyArray<{ mark: "dot", text: string }> }} History
 */

/**
 * Split a list into `count` reaches whose lengths differ by at most one, the earlier reaches taking the extra.
 * @param {KeyNode[]} list
 * @param {number} count
 * @returns {KeyNode[][]}
 */
function split(list, count) {
  const base = Math.floor(list.length / count);
  const extra = list.length % count;
  /** @type {KeyNode[][]} */
  const parts = [];
  let at = 0;
  for (let index = 0; index < count; index += 1) {
    const size = base + (index < extra ? 1 : 0);
    if (size > 0) parts.push(list.slice(at, at + size));
    at += size;
  }
  return parts;
}

/**
 * @param {any} model the validated model
 * @param {{ tags?: Record<string, { date: string }> } | null | undefined} history the tags reachable from the pin
 * @param {import("./history-words.mjs").HistoryWords} words
 * @returns {History | null}
 */
export function historyOf(model, history, words) {
  const stated = model.history ?? [];
  if (!stated.length || !history) return null;
  const tags = history.tags ?? {};
  /** @type {KeyNode[]} */
  const nodes = stated.map((/** @type {any} */ node) => {
    const tag = tags[node.release];
    if (!tag)
      refuse(
        "model_history_release_unknown",
        `The key node "${node.name}" names release ${node.release}, which is not reachable from the pin.`,
      );
    return { name: node.name, date: tag.date, change: node.change };
  });
  const reaches = split(nodes, nodes.length <= 6 ? 2 : 3).map((list, index) => {
    /** @type {"right" | "left"} */
    const direction = index % 2 === 0 ? "right" : "left";
    return {
      direction,
      from: /** @type {KeyNode} */ (list[0]).date,
      to: /** @type {KeyNode} */ (list[list.length - 1]).date,
      nodes: direction === "right" ? list : [...list].reverse(),
    };
  });
  return {
    title: words.title,
    question: words.question,
    answer: words.answer({
      nodes: nodes.length,
      from: /** @type {KeyNode} */ (nodes[0]).date,
      to: /** @type {KeyNode} */ (nodes[nodes.length - 1]).date,
    }),
    reaches,
    legend: [{ mark: "dot", text: words.legend.dot }],
  };
}
