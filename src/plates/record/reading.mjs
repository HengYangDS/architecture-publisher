import { stagedSpecimen } from "../../names.mjs";
import { wordsOf } from "../../locale.mjs";

/**
 * The reading page's record: the specimen the engine drew and the marks the edition draws, each region and mark
 * named in the model's language. It is built from the plates alone, so it lives apart from the rest of the record.
 */

/** The label of a part's paragraph in the index, which a part's name on a plate links to. */
export const partKey = (/** @type {string} */ id) => `archpub-part-${id}`;

/** A strip sample's size as its row states it, in bytes of 1000 or KB. */
const sizeOf = (/** @type {number} */ bytes) =>
  bytes < 1000 ? `${bytes} B` : `${bytes / 1000} KB`;

/**
 * The reading page's record: the specimen the engine drew, with its regions' names and boxes; the kinds the plates
 * show; and three groups of rows, each row a region of the specimen or a mark the edition's legend holds, with one
 * sentence. A row stands only where the edition draws its mark; a relation's line stands always, drawn as the table
 * of lines draws one, since no plate's key holds it.
 * @param {any} figures the reading page's figures (`readingFigures`)
 * @param {any[]} plates the edition's composed plates
 * @param {import("../guide-words.mjs").GuideWords} words
 * @param {{ spans: readonly number[] }} facts the plates' measured facts
 * @param {string} locale the model's language
 */
export function readingOf(figures, plates, words, facts, locale) {
  const { specimen, relation, kinds, accented, numbered } = figures;
  const legend = plates.flatMap((plate) => plate.legend ?? []);
  const drawn = new Set(plates.flatMap((plate) => plate.lines ?? []));
  // A matrix draws its count, its hub and its statuses as cells; its key's cell for the mark is its entry for it: a
  // count where the cell holds one, a status where it names one, and the hub's otherwise.
  const cell = {
    count: (/** @type {any} */ entry) => "count" in entry,
    hub: (/** @type {any} */ entry) => !("count" in entry) && entry.status === undefined,
    planned: (/** @type {any} */ entry) => entry.status === "planned",
    retired: (/** @type {any} */ entry) => entry.status === "retired",
  };
  /** The edition's legend entry for a mark, where a plate draws it. */
  const keyed = (/** @type {string} */ shape, /** @type {number | null} */ band = null) =>
    legend.find(
      (entry) =>
        (entry.shape === shape && (band === null || entry.band === band)) ||
        (entry.shape === "cell" && band === null && cell[shape]?.(entry) === true),
    );
  /** A row that shows a mark's sample, where a plate of the edition draws the mark. */
  const sampled = (/** @type {any} */ entry, /** @type {string} */ text) =>
    entry ? [{ ...entry, text }] : [];
  const { regions } = specimen;
  const link = partKey(specimen.id);
  /** A row that names one of the specimen's regions, where the specimen has it. */
  const named = (/** @type {string} */ id, /** @type {string} */ text) =>
    regions[id]
      ? [
          {
            label: words.labels[/** @type {keyof typeof words.labels} */ (id)],
            text,
          },
        ]
      : [];
  const scale = keyed("length");
  // A band lies between two counts of days before the pin's commit; the newest has no nearer bound and the oldest
  // no farther one.
  const days = facts.spans.map((span) => Math.round(span / 86400));
  const bounds = [null, ...days, null];
  const date = keyed("reference")?.date ?? null;
  const context = legend.some(
    (entry) => entry.shape === "outside" && entry.label === wordsOf(locale).context,
  );
  const boundary =
    keyed("boundary") ?? keyed("bracket") ?? (drawn.has("boundary") ? { shape: "boundary" } : null);
  return {
    title: words.title,
    lead: words.lead,
    specimen: {
      file: stagedSpecimen(),
      alt: words.specimen(specimen.label),
      width: specimen.width,
      height: specimen.height,
      card: specimen.card,
      runs: specimen.runs,
      disc: specimen.disc,
      link,
    },
    // The specimen's regions, each with its label and its box, in the specimen's own px.
    labels: /** @type {const} */ (["bar", "name", "strip", "kind", "number"]).flatMap((id) =>
      regions[id] ? [{ id, label: words.labels[id], box: regions[id] }] : [],
    ),
    groups: [
      {
        heading: words.partHeading,
        rows: [
          ...named("name", words.name),
          ...named("kind", words.part.kind),
          ...named("bar", accented ? words.part.bar : words.part.barPlain),
          ...named("number", words.part.number),
        ],
      },
      {
        heading: words.stripHeading,
        rows: [
          ...sampled(scale, scale ? words.scale(sizeOf(scale.bytes)) : ""),
          ...bounds
            .slice(0, -1)
            .flatMap((from, band) =>
              sampled(keyed("band", band), words.band(from, bounds[band + 1], date)),
            ),
        ],
      },
      {
        heading: words.linesHeading,
        rows: [
          {
            ...relation,
            text: numbered ? words.lines.relationNumbered : words.lines.relation,
          },
          ...sampled(keyed("count"), words.lines.count),
          ...sampled(keyed("hub"), words.lines.hub),
          ...sampled(keyed("implied"), words.lines.implied),
          ...sampled(keyed("joint"), words.lines.joint),
          ...sampled(keyed("crossing"), words.lines.crossing),
          ...sampled(boundary, words.lines.boundary),
          ...sampled(keyed("outside"), words.outside(context)),
          ...sampled(keyed("planned"), words.lines.planned),
          ...sampled(keyed("retired"), words.lines.retired),
        ],
      },
    ].filter(({ rows }) => rows.length),
    kindsHeading: words.kindsHeading,
    kinds: kinds.map((/** @type {any} */ { count, ...kind }) => ({
      ...kind,
      count: words.parts(count),
    })),
  };
}
