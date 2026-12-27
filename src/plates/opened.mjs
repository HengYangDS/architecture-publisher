/**
 * The opened part page's record: one part of the work opened on its files at the pin, drawn from the measured
 * facts and the model's statements alone. The parts are ranked by rule — among the components that own a file at
 * the pin, the one the most relations touch; ties go to the part more of those relations cite a file of, then the
 * part holding more bytes, then the model's order — and the page opens the first candidate, in that order, whose
 * page fits the body. No checkout, or no component owning a file, gives no page.
 */

import { bandWords, measureWordsOf } from "../locale.mjs";
import { kbText } from "./sizes.mjs";
import { platesWordsOf } from "./words.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, question: string, answer: string, counts: string,
 *   details: ReadonlyArray<{ label: string, text: string }>,
 *   fileHeading: string, ageHeading: string,
 *   rows: ReadonlyArray<{ path: string, bytes: number, kb: string, age: string }>,
 *   relations: ReadonlyArray<{ other: string, arrow: string, cited: number[] }>,
 *   scale: number,
 *   legend: Array<{ mark: "bar" | "band" | "leaves" | "arrives" | "dot", text: string, sample?: string }>,
 * }} Opened
 */

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./opened-words.mjs").OpenedWords} words
 * @returns {Opened[] | null} the candidates in the rule's order, or none without a checkout or files
 */
export function openedOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Map<string, any[]>} */
  const touching = new Map();
  for (const relation of model.relations) {
    for (const id of new Set([relation.from, relation.to])) {
      if (!touching.has(id)) touching.set(id, []);
      touching.get(id)?.push(relation);
    }
  }
  /** @type {Array<{ component: any, part: any, relations: any[], carried: number, order: number }>} */
  const owned = [];
  for (const component of model.components) {
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    const relations = touching.get(component.id) ?? [];
    const paths = new Set(part.files.map((/** @type {any} */ file) => file.path));
    const carried = relations.filter((/** @type {any} */ relation) =>
      (relation.files ?? []).some((/** @type {string} */ path) => paths.has(path)),
    ).length;
    owned.push({ component, part, relations, carried, order: owned.length });
  }
  if (!owned.length) return null;
  owned.sort(
    (a, b) =>
      b.relations.length - a.relations.length ||
      b.carried - a.carried ||
      b.part.bytes - a.part.bytes ||
      a.order - b.order,
  );
  // A band's words are the plates' own: the days of the spans before the pin, newest first.
  const names = bandWords(facts.spans, measureWordsOf(model.locale)["file-age-band"]);
  const list = platesWordsOf(model.locale).list;
  const labelOf = (/** @type {string} */ id) =>
    /** @type {string} */ (
      (
        model.components.find((/** @type {any} */ one) => one.id === id) ??
        model.groups.find((/** @type {any} */ one) => one.id === id)
      )?.label ?? id
    );
  return owned.map(({ component, part, relations }) => {
    const rows = part.files.map((/** @type {any} */ file) => ({
      path: file.path,
      bytes: file.bytes,
      kb: kbText(file.bytes),
      age: names[file.band] ?? names[names.length - 1],
    }));
    /** @type {Map<string, number>} */
    const rowOf = new Map(rows.map((row, at) => [row.path, at]));
    const columns = relations.map((/** @type {any} */ relation) => {
      const leaves = relation.from === component.id;
      const otherId = leaves ? relation.to : relation.from;
      const cited = [
        ...new Set(
          /** @type {number[]} */ (
            (relation.files ?? [])
              .map((/** @type {string} */ path) => rowOf.get(path))
              .filter((/** @type {number | undefined} */ at) => at !== undefined)
          ),
        ),
      ].sort((a, b) => a - b);
      return {
        other: labelOf(otherId),
        arrow: leaves ? words.leaves(relation.label) : words.arrives(relation.label),
        leaves,
        cited,
      };
    });
    // Only relations that cite at least one file of the part stand as columns; a relation citing none is dropped.
    const shown = columns.filter((column) => column.cited.length > 0);
    const kind =
      model.kinds.find((/** @type {any} */ one) => one.id === component.kind)?.label ?? null;
    /** @type {Opened["legend"]} */
    const legend = [
      { mark: "bar", text: words.legend.bar },
      { mark: "band", text: words.legend.band, sample: names[0] },
    ];
    if (shown.some((column) => column.leaves))
      legend.push({ mark: "leaves", text: words.legend.leaves });
    if (shown.some((column) => !column.leaves))
      legend.push({ mark: "arrives", text: words.legend.arrives });
    if (shown.length > 0)
      legend.push({ mark: "dot", text: words.legend.dot });
    return {
      title: words.title(component.label),
      lead: words.lead,
      question: words.question,
      answer: words.answer({
        files: rows.length,
        kb: kbText(part.bytes),
        relations: shown.length,
      }),
      counts: [
        kind,
        words.files(rows.length),
        `${kbText(part.bytes)} KB`,
        words.relations(shown.length),
      ]
        .filter(Boolean)
        .join(" · "),
      details: component.details.map((/** @type {[string, string[]]} */ [name, values]) => ({
        label: name,
        text: values.join(list),
      })),
      fileHeading: words.file,
      ageHeading: words.changed,
      rows,
      relations: shown.map(({ other, arrow, cited }) => ({ other, arrow, cited })),
      scale: rows.reduce((most, row) => Math.max(most, row.bytes), 0),
      legend,
    };
  });
}
