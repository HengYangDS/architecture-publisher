/**
 * The opened part page's record: one part of the work opened on its files at the pin, drawn from the measured
 * facts and the model's statements alone. The part is chosen by rule: among the components that own a file at the
 * pin, the one the most relations touch; ties go to the part more of those relations cite a file of, then the
 * part holding more bytes, then the model's order. No checkout, or no component owning a file, gives no page.
 */

import { measureWordsOf } from "../locale.mjs";
import { kbText } from "./sizes.mjs";
import { platesWordsOf } from "./words.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, counts: string,
 *   details: ReadonlyArray<{ label: string, text: string }>,
 *   file: string, changed: string,
 *   rows: ReadonlyArray<{ path: string, bytes: number, kb: string, band: number, changed: string }>,
 *   relations: ReadonlyArray<{ other: string, label: string, leaves: boolean, arrow: string, cited: number[] }>,
 *   scale: number,
 *   legend: Array<{ mark: "bar" | "band" | "leaves" | "arrives" | "dot", text: string, sample?: string }>,
 * }} Opened
 */

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./opened-words.mjs").OpenedWords} words
 * @returns {Opened | null}
 */
export function openedOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Array<{ component: any, part: any, order: number }>} */
  const owned = [];
  for (const component of model.components) {
    if (component.group) continue;
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    owned.push({ component, part, order: owned.length });
  }
  if (!owned.length) return null;
  const touching = (/** @type {any} */ component) =>
    model.relations.filter(
      (/** @type {any} */ relation) =>
        relation.from === component.id || relation.to === component.id,
    );
  const ranked = owned
    .map((entry) => {
      const relations = touching(entry.component);
      const paths = new Set(entry.part.files.map((/** @type {any} */ file) => file.path));
      const carried = relations.filter((/** @type {any} */ relation) =>
        (relation.files ?? []).some((/** @type {string} */ path) => paths.has(path)),
      ).length;
      return { ...entry, relations, carried };
    })
    .sort(
      (a, b) =>
        b.relations.length - a.relations.length ||
        b.carried - a.carried ||
        b.part.bytes - a.part.bytes ||
        a.order - b.order,
    );
  const { component, part, relations: touchingRelations } = ranked[0];
  // A band's words are the plates' own: the days of the spans before the pin, newest first.
  const measures = measureWordsOf(model.locale)["file-age-band"];
  const days = facts.spans.map((/** @type {number} */ span) => Math.round(span / 86400));
  const bandWord = (/** @type {number} */ band) => {
    if (band <= 0) return measures.newest(days[0]);
    if (band >= days.length) return measures.oldest(days[days.length - 1]);
    return measures.middle(days[band - 1], days[band]);
  };
  const rows = part.files.map((/** @type {any} */ file) => ({
    path: file.path,
    bytes: file.bytes,
    kb: kbText(file.bytes),
    band: file.band,
    changed: bandWord(file.band),
  }));
  /** @type {Map<string, number>} */
  const rowOf = new Map(rows.map((row, at) => [row.path, at]));
  const labelOf = (/** @type {string} */ id) =>
    /** @type {string} */ (
      (
        model.components.find((/** @type {any} */ one) => one.id === id) ??
        model.groups.find((/** @type {any} */ one) => one.id === id)
      )?.label ?? id
    );
  const relations = touchingRelations.map((/** @type {any} */ relation) => {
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
    const arrow = leaves ? words.leaves(relation.label) : words.arrives(relation.label);
    return { other: labelOf(otherId), label: relation.label, leaves, arrow, cited };
  });
  const kind =
    model.kinds.find((/** @type {any} */ one) => one.id === component.kind)?.label ?? null;
  const list = platesWordsOf(model.locale).list;
  /** @type {Opened["legend"]} */
  const legend = [
    { mark: "bar", text: words.legend.bar },
    { mark: "band", text: words.legend.band, sample: bandWord(0) },
  ];
  if (relations.some((relation) => relation.leaves))
    legend.push({ mark: "leaves", text: words.legend.leaves });
  if (relations.some((relation) => !relation.leaves))
    legend.push({ mark: "arrives", text: words.legend.arrives });
  if (relations.some((relation) => relation.cited.length > 0))
    legend.push({ mark: "dot", text: words.legend.dot });
  return {
    title: words.title(component.label),
    lead: words.lead,
    counts: [
      kind,
      words.files(rows.length),
      `${kbText(part.bytes)} KB`,
      words.relations(relations.length),
    ]
      .filter(Boolean)
      .join(" · "),
    details: component.details.map((/** @type {[string, string[]]} */ [name, values]) => ({
      label: name,
      text: values.join(list),
    })),
    file: words.file,
    changed: words.changed,
    rows,
    relations,
    scale: rows.reduce((most, row) => Math.max(most, row.bytes), 0),
    legend,
  };
}
