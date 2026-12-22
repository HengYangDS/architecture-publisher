import {
  OVERVIEW_KEY,
  filesOf,
  plateKey,
  shortRevisions,
  shortRevision,
  stagedPlate,
  stagedSpecimen,
  two,
} from "../names.mjs";
import { CATEGORY_LOOKS } from "../kinds.mjs";
import { wordsOf } from "../locale.mjs";
import { backOf } from "./back.mjs";
import { changeOf } from "./change.mjs";
import { historyOf } from "./history.mjs";
import { openedOf } from "./opened.mjs";
import { whereaboutsOf } from "./whereabouts.mjs";
import { platesWordsOf } from "./words.mjs";

/**
 * The record the house class typesets a delivery's plates from: the model's own text, the facts the build
 * records, the plates' words in the model's language, each plate's figure, runs and key with the index entry of
 * each part it draws, the index of the parts by name, a paragraph each, the reading page, the repository's
 * structure page and the opened part page.
 */

/** The components a plate draws, each once, in the order of its runs. */
const partsOf = (plate) => [
  ...new Set(plate.runs.flatMap((run) => (run.component ? [run.component] : []))),
];

/**
 * A name as the words an index sorts it by: each word, and within a word each run of one script, since a name
 * such as "Agent技能" is read as two words whether or not a space parts them.
 * @param {string} name
 */
const runsOf = (name) =>
  name
    .split(/\s+/u)
    .flatMap((word) => word.match(/[\p{Script=Latin}\p{Nd}]+|[^\p{Script=Latin}\p{Nd}]+/gu) ?? [])
    .map((run) => ({ run, latin: /^[\p{Script=Latin}\p{Nd}]/u.test(run) }));

/**
 * The order of two names in an index: word by word, a word in Latin letters or digits before any other, two of one
 * script as the model's language sorts them, and a name that begins another before it. Two names of the same words
 * stand in the order of their characters, so that no two names are equal.
 * @param {string} one
 * @param {string} other
 * @param {string} locale the model's language
 */
export function compareNames(one, other, locale) {
  const [a, b] = [runsOf(one), runsOf(other)];
  for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
    if (a[index].latin !== b[index].latin) return a[index].latin ? -1 : 1;
    const order = a[index].run.localeCompare(b[index].run, locale, { numeric: true });
    if (order !== 0) return order;
  }
  if (a.length !== b.length) return a.length - b.length;
  return one < other ? -1 : one > other ? 1 : 0;
}

/** The label of a part's paragraph in the index, which a part's name on a plate links to. */
const partKey = (/** @type {string} */ id) => `archpub-part-${id}`;

/**
 * A view's summary as a drawing sheet's general notes: one note a sentence of it, or a clause it sets apart with a
 * semicolon where the summary carries several facts in one sentence, each beginning with a capital and ending with a
 * full stop. A Chinese or Japanese sentence ends at its full-width stop, which no space follows, and after the closing
 * quote or bracket that stands against the stop, if any; any other language's sentences are the segments the locale's
 * sentence rules give, so an abbreviation such as "i.e." or "etc." does not end one. A sheet with no summary has no
 * notes.
 * @param {string | null} summary
 * @param {string} locale
 */
function generalNotesOf(summary, locale) {
  if (!summary) return [];
  const han = locale.startsWith("zh") || locale.startsWith("ja");
  const stop = /[.!?。！？][”’」』）")\]]?$/u;
  const ends = han ? "。" : ".";
  const sentences = han
    ? summary.split(/(?<=[.!?])\s+|(?<=[。！？][”’」』）]?)(?![”’」』）])\s*/u)
    : [...new Intl.Segmenter(locale, { granularity: "sentence" }).segment(summary)].map(
        ({ segment }) => segment,
      );
  return sentences
    .flatMap((sentence) => sentence.split(/(?<=[;；])\s*/u))
    .map((one) => one.trim())
    .filter(Boolean)
    .map((one) => {
      // Each note stands on its own line, numbered, so each opens with a capital and closes with a full stop; a
      // clause the summary ended with a semicolon loses it, since a note is not followed by another.
      const said = one.trim().replace(/[;；]$/u, "");
      const note = said.charAt(0).toUpperCase() + said.slice(1);
      return stop.test(note) ? note : note + ends;
    });
}

/**
 * A plate's title block, which takes the foot's place on its page, as a drawing sheet's (ISO 7200's data fields):
 * the work's title and release; the plate's number among how many, which is the sheet's, and its title; the date of
 * the commit the plates are drawn at and that commit, its editors, the language and the license; each a label in the
 * plates' language, the commit and the editors by the words the colophon and the title page name them by, and its
 * value, a field the work does not state left out. At its right end the locator: every part that a plate draws once,
 * under the number of the first plate that draws it, the plate's own number marked and the parts it draws inked.
 * @param {{ model: any, words: import("./words.mjs").PlatesWords, title: string, release: string | null,
 *   revision: string | null, date: string | null, editors: string[], drawn: string[][], pages: string[],
 *   index: number, publisher: string }} sheet `pages` the plates' numbers in order, `index` this plate's place among
 *   them, `publisher` the version of the publisher that draws it
 */
function sheetOf({
  model,
  words,
  title,
  release,
  revision,
  date,
  editors,
  drawn,
  pages,
  index,
  publisher,
}) {
  const labels = words.sheet;
  const cell = (/** @type {string} */ label, /** @type {string | null} */ value) =>
    value ? [{ label, value }] : [];
  const seen = new Set();
  const groups = drawn.map((parts, at) => {
    const first = parts.filter((id) => !seen.has(id));
    for (const id of first) seen.add(id);
    return {
      number: pages[at],
      own: at === index,
      inked: first.map((id) => drawn[index].includes(id)),
    };
  });
  return {
    cells: [
      ...cell(labels.title, release ? `${model.title} ${release}` : model.title),
      ...cell(labels.plate, `${labels.of(pages[index], two(pages.length))} · ${title}`),
      ...cell(labels.date, date),
      ...cell(words.commit, revision),
      ...cell(words.edited, editors.join(words.list)),
      ...cell(labels.language, model.locale),
      ...cell(labels.license, model.license ?? null),
    ],
    locator: { label: labels.parts, groups },
    // A drawing set's own block, at the sheet's right: the work over its view, then the sheet's number, its place
    // among the sheets, the revision it is drawn at, the commit's date, its scale and its drafter, each as a drawing
    // set states them; no sheet states a scale it does not draw to.
    work: model.title,
    view: labels.view,
    generalNotes: labels.generalNotes,
    relations: labels.relations,
    relationNumber: labels.relationNumber,
    schedule: labels.schedule,
    partNumber: labels.partNumber,
    item: labels.item,
    kind: labels.kind,
    owns: labels.owns,
    noFile: labels.noFile,
    // The sheet's key: its title, and the name of the boundary's row.
    key: labels.key,
    relation: labels.relation,
    package: labels.package,
    revision: labels.revision,
    // Two to a row, as the prototype's title block sets them: the drawing over its sheet, the revision over its date,
    // the scale over the licence, and who drew it over the acceptance.
    drawing: [
      { label: labels.drawing, value: pages[index] },
      { label: labels.sheetNumber, value: labels.of(pages[index], two(pages.length)) },
      { label: labels.revision, value: revision ?? "—" },
      { label: labels.date, value: date ?? "—" },
      { label: labels.scale, value: labels.notToScale },
      { label: labels.license, value: model.license ?? "—" },
      { label: labels.drawn, value: `archpub ${publisher}` },
    ],
    accepted: labels.accepted,
  };
}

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
 * @param {import("./guide-words.mjs").GuideWords} words
 * @param {{ spans: readonly number[] }} facts the plates' measured facts
 * @param {string} locale the model's language
 */
function readingOf(figures, plates, words, facts, locale) {
  const { specimen, relation, kinds } = figures;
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
      ? [{ label: words.labels[/** @type {keyof typeof words.labels} */ (id)], text }]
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
      link,
    },
    // The specimen's regions, each with its label and its box, in the specimen's own px.
    labels: /** @type {const} */ (["bar", "name", "strip", "kind", "count", "details"]).flatMap(
      (id) => (regions[id] ? [{ id, label: words.labels[id], box: regions[id] }] : []),
    ),
    groups: [
      {
        heading: words.partHeading,
        rows: [
          ...named("name", words.name),
          ...named("kind", words.part.kind),
          ...named("count", words.part.count),
          ...named("details", words.part.details),
          ...named("bar", words.part.bar),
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
          { ...relation, text: words.lines.relation },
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
    ],
    kindsHeading: words.kindsHeading,
    kinds: kinds.map((/** @type {any} */ { count, ...kind }) => ({
      ...kind,
      count: words.parts(count),
    })),
  };
}

/**
 * The Swiss page's record: the view's statements, the sentences of its summary; its three counts, the parts the
 * plate draws, the relations its figure draws and the paths those parts claim at the pin; its key, each kind drawn
 * with its count and its category; and the facts of its foot.
 */
function swissOf({ plate, model, words, facts, drawn, release, short, date, publisher }) {
  const owned = new Set();
  for (const id of drawn) {
    const group = model.groups.find((/** @type {any} */ one) => one.id === id);
    for (const member of group ? group.members : [id]) for (const path of facts.owned(member)) owned.add(path);
  }
  const kindOf = (/** @type {string} */ id) =>
    model.components.find((/** @type {any} */ one) => one.id === id)?.kind ?? null;
  // The fill a kind's colour block takes on the Swiss key: the accent for the category the house marks with the
  // accent, the ink for one outside the system, the paper within an ink stroke for the database, the lightest dye
  // for every other.
  const fillOf = (/** @type {string} */ category) => {
    const look = CATEGORY_LOOKS[category];
    return look?.accent ? "accent" : look?.outside ? "ink" : category === "database" ? "paper" : "field";
  };
  const kinds = model.kinds
    .map((/** @type {any} */ kind) => ({
      label: kind.label,
      category: kind.category,
      fill: fillOf(kind.category),
      count: drawn.filter((id) => kindOf(id) === kind.id).length,
    }))
    .filter((one) => one.count > 0);
  const relations = (plate.report?.paths ?? []).reduce((sum, path) => sum + path.relations.length, 0);
  return {
    statements: generalNotesOf(plate.summary ?? null, model.locale),
    counts: {
      parts: drawn.length,
      relations,
      paths: owned.size,
      labels: {
        parts: words.swiss.parts,
        relations: words.swiss.relations,
        paths: words.swiss.paths(short ?? ""),
      },
    },
    kinds,
    foot: {
      work: `${model.title}${release ? ` ${release}` : ""}`,
      revision: short,
      date,
      publisher: `Architecture Publisher ${publisher}`,
      license: model.license ?? null,
    },
  };
}

/**
 * The plates' record.
 * @param {{
 *   model: any, plates: any[], icons: any,
 *   facts: { owned: (id: string) => readonly string[], read: number, date: string | null,
 *     release: string | null, spans: readonly number[], part: (component: any) => any },
 *   reading: any,
 *   publisher: string, typst: string, overview: boolean, page: string,
 *   time: number | null, views?: any[], history?: any, change?: any,
 *   unverified?: { plate: (plate: any) => { parts: number, relations: number },
 *     edition: { parts: number, relations: number } },
 * }} input
 *   `facts` are the plates' measured facts: each part's files in claim order, the number of files read, the
 *   pin's date and release, and each part's measured files by component (`part`, null without a checkout).
 *   `time` is the time the plates are dated by, in seconds, or none. `views` are the planned views, whose
 *   relations include an overview's aggregated ones (`overview-1` and the like).
 *   `history` is the releases reachable from the pin, as `src/sources/history.mjs` reads them, or none.
 *   `change` is the change between the pin and the release before it, as `src/sources/change.mjs` reads it, or none.
 */
export function platesRecord(input) {
  const { model, plates, icons, facts, time: datedAt } = input;
  const { release } = facts;
  const words = platesWordsOf(model.locale);
  const repository = model.repository;
  const short = repository ? shortRevision(repository.revision) : null;
  const { date } = facts;
  const editors = model.editors.map(({ name }) => name);
  const subject = `${repository?.name ?? model.title}${release ? ` ${release}` : ""}`;
  const at = short ? `${short}${date ? ` · ${date}` : ""}` : null;
  const drawn = plates.map(partsOf);
  // A relation's ends are components, or a group where an overview aggregates its members' relations.
  const labelOf = (/** @type {string} */ id) =>
    /** @type {any} */ (
      model.components.find((/** @type {any} */ one) => one.id === id) ??
        model.groups.find((/** @type {any} */ one) => one.id === id)
    ).label;
  // A relation's mark carries the ids its view gave it: a model's relation, or an overview's aggregated one.
  const relationById = new Map(
    [...model.relations, ...(input.views ?? []).flatMap((view) => view.relations ?? [])].map(
      (one) => [one.id, one],
    ),
  );
  /** One line per label and other part: two relations alike say one thing. */
  const once = (/** @type {Array<{ label: string, key: string, other: string }>} */ list) => [
    ...new Map(list.map((one) => [JSON.stringify([one.label, one.key]), one])).values(),
  ];
  /** What a page cannot verify at the pin, counted, with the words that say it; none counted is nothing unverified. */
  const unverifiedWords = (
    /** @type {{ parts: number, relations: number } | undefined} */ count,
  ) => {
    const { parts, relations } = count ?? { parts: 0, relations: 0 };
    return { parts, relations, text: words.sheet.unverified(parts, relations) };
  };
  const plateRecords = plates.map((plate, index) => {
    const number = two(plate.page);
    // A section's schedule of parts: each part this sheet draws, its part number, its name, its kind and how many
    // files it claims at the pin. The drawing sheet's schedule prints no file (the index keeps them); a style whose
    // reading column tables the parts prints the count, and the accent where it is none.
    const schedule = (plate.codes ?? []).map((code) => {
      const component = model.components.find((/** @type {any} */ one) => one.id === code.id);
      // A group card stands for its members' files together, as its strip does (src/facts/plates.mjs).
      const group = model.groups.find((/** @type {any} */ one) => one.id === code.id);
      const claimed = component ? [code.id] : (group?.members ?? []);
      return {
        code: code.code,
        x: code.x,
        y: code.y,
        item: component?.label ?? group?.label ?? code.id,
        kind: model.kinds.find(({ id }) => id === component?.kind)?.label ?? null,
        files: claimed.reduce((count, id) => count + facts.owned(id).length, 0),
      };
    });
    return {
      key: plateKey(plate.page),
      number,
      views: plate.views,
      figureWidth: plate.width,
      figureHeight: plate.height,
      extent: plate.extent,
      // A sheet sets its view's summary as its general notes instead, and reads the same field.
      summary: plate.summary ?? null,
      // Its parts' notes beside the figure, with the summary at their head, or under it, as the engine set them; and
      // the discs that number their cards, in the figure's px.
      notes: plate.notes ?? null,
      discs: plate.discs ?? [],
      sheet: sheetOf({
        model,
        words,
        title: plate.title,
        release,
        revision: short,
        date,
        editors,
        drawn,
        pages: plates.map(({ page }) => two(page)),
        index,
        publisher: input.publisher,
      }),
      // The Swiss page's record: its statements, counts, key and foot.
      swiss: swissOf({ plate, model, words, facts, drawn: drawn[index], release, short, date, publisher: input.publisher }),
      // The sheet's general notes, which a drawing set numbers under its schedule: the view's own words.
      generalNotes: generalNotesOf(plate.summary ?? null, model.locale),
      schedule,
      // A drawing set's marks on its relations: R and the label's place in reading order, with the box it stands in.
      relationMarks: plate.relationMarks ?? [],
      // The sheet's relation schedule: one row for each mark its figure rings, the parts the relations the mark
      // stands for join and the words they set, so a long relation reads here rather than on its wire. A mark that
      // stands for several relations (one fan bus) is one row, each list naming what its relations say once.
      relations: (plate.relationMarks ?? []).flatMap((mark) => {
        const found = (mark.relations ?? []).map((id) => relationById.get(id)).filter(Boolean);
        if (!found.length) return [];
        const join = (/** @type {(one: any) => string} */ pick) =>
          [...new Set(found.map(pick))].join(", ");
        return [
          {
            mark: mark.mark,
            from: join((one) => labelOf(one.from)),
            to: join((one) => labelOf(one.to)),
            label: join((one) => one.label ?? ""),
          },
        ];
      }),
      // A figure that keeps the full body and sets no summary above it: the answer stands in the plate's head.
      answer: plate.reading === "omitted" ? (plate.summary ?? null) : null,
      // The lines the engine broke that answer into, measuring the head as the page sets it; none where it does not fit.
      answerLines: plate.reading === "omitted" ? (plate.head?.lines ?? null) : null,
      // Above a figure that keeps the full width: the summary alone, and the lines the engine broke it into.
      standfirst: plate.reading === "above" ? plate.standfirst.lines : null,
      file: stagedPlate(plate.page),
      // A sheet that draws its figure smaller on the plate states the step it drew at; every other page draws at the
      // plate's own, which a page states by naming no step.
      ...(plate.scale ? { scale: plate.scale } : {}),
      title: plate.title,
      question: plate.question,
      back: input.overview ? backOf(model, plate.views, plate.title, words.overview) : null,
      alt: words.plate(number, plate.title, plate.question),
      runs: plate.runs,
      // A kind's mark is its icon; every other mark is its legend entry as the plate drew it, so the house class
      // sets each sample (a band's dye, a strip's length, a count) at the plate's own scale.
      marks: plate.legend.map((entry) =>
        entry.icon
          ? { label: entry.label, artwork: icons.artwork(entry.icon), color: entry.color }
          : { ...entry },
      ),
      // Each part the plate draws, by the key of its paragraph in the index, which its name links to.
      parts: Object.fromEntries(
        plate.runs
          .filter((run) => run.component && model.components.some(({ id }) => id === run.component))
          .map((run) => [run.component, partKey(run.component)]),
      ),
      // The parts that claim no file and the relations that cite none on this plate, counted, with the words that
      // say it: the style's foot states them where it counts what is not verified.
      unverified: unverifiedWords(input.unverified?.plate(plate)),
    };
  });
  /**
   * The reading note about the page's name: the name is one word of it, which the class never breaks. Every
   * language names the page once.
   */
  const note = words.readingNote(input.page).split(input.page);
  if (note.length !== 2) throw new Error("The reading note names the page once.");
  const [before, after] = note;
  const { data } = filesOf(model.id);
  const url = repository?.url ? repository.url.replace(/\.git$/u, "") : null;
  return {
    locale: model.locale,
    title: model.title,
    question: model.question,
    summary: shortRevisions(model.summary),
    scope: shortRevisions(model.scope),
    limits: (model.limits ?? []).map(shortRevisions),
    editors,
    keywords: [...new Set([model.id, repository?.name ?? model.id])],
    committed:
      datedAt !== null
        ? (() => {
            const time = new Date(datedAt * 1000);
            return [
              time.getUTCFullYear(),
              time.getUTCMonth() + 1,
              time.getUTCDate(),
              time.getUTCHours(),
              time.getUTCMinutes(),
              time.getUTCSeconds(),
            ];
          })()
        : null,
    subject: { date },
    byline: [
      { label: words.subject, value: subject, note: at },
      ...(editors.length
        ? [
            {
              label: words.edited,
              value: editors.join(words.list),
              note: model.license ? words.license(model.license) : null,
            },
          ]
        : []),
      {
        label: words.published,
        value: `Architecture Publisher ${input.publisher}`,
        note: `Typst ${input.typst} · ${words.standards}`,
      },
    ],
    // The overview's own entry on the first page of the contents: where it leads, its name and one line, the claim
    // the model states. It has no number, which would read as a plate's. The lead stands on the overview's own
    // page. The contents' rows are the plates themselves.
    front: input.overview
      ? {
          key: OVERVIEW_KEY,
          title: words.overview,
          claim: model.overview?.claim ?? null,
        }
      : null,
    // The index: every part once, by name, as a paragraph: its kind, the details the model states, the parts it
    // reaches and those that reach it by the relations' labels, each by the key of its paragraph, and the plates that
    // draw it, each by its number and its page's label. No entry lists a source path (the holder, 2026-12-05).
    index: model.components
      .map((component) => ({
        key: partKey(component.id),
        label: component.label,
        kind: model.kinds.find(({ id }) => id === component.kind)?.label ?? null,
        details: component.details.map(([name, values]) => ({
          name,
          text: values.join(words.list),
        })),
        out: once(
          model.relations
            .filter(({ from }) => from === component.id)
            .map(({ label, to }) => ({ label, key: partKey(to), other: labelOf(to) })),
        ),
        in: once(
          model.relations
            .filter(({ to }) => to === component.id)
            .map(({ label, from }) => ({ label, key: partKey(from), other: labelOf(from) })),
        ),
        plates: plateRecords
          .filter((_, index) => drawn[index].includes(component.id))
          .map(({ number, key }) => ({ number, key })),
      }))
      .sort((one, other) => compareNames(one.label, other.label, model.locale)),
    // The line that closes the index: the repository by the one address the model states, or by its name alone;
    // the files read; and the plates' two other carriers, the page and the data, beside this file.
    closing: [
      ...(repository
        ? [
            {
              label: words.repository,
              value: url ? url.replace(/^https?:\/\//u, "") : repository.name,
              url,
            },
          ]
        : []),
      ...(facts.read ? [{ label: words.read, value: words.readValue(facts.read), url: null }] : []),
      { label: words.page, value: input.page, url: input.page },
      { label: words.data, value: data, url: data },
    ],
    words: {
      plates: words.plates,
      contents: words.contents,
      overview: words.overview,
      writtenFrom: input.overview && facts.read ? words.writtenFrom(facts.read) : null,
      scope: words.scope,
      limits: words.limits,
      reading: words.reading,
      readingNote: { before, name: input.page, after },
      // Under the title of each page of contents that take more than one.
      plateCount: words.plateCount(plates.length),
      index: words.index,
      indexLead: words.indexLead,
      attached: words.attached,
      foot: short ? words.foot(model.title, release, short, date) : model.title,
    },
    plates: plateRecords,
    reading: readingOf(input.reading, plates, words.guide, facts, model.locale),
    // The repository's structure: where each part's files stand at the pin; none without a checkout or files.
    whereabouts: whereaboutsOf(model, facts, words.whereabouts),
    // The opened part page's candidates, most touched first: each one's files and the relations touching it; none
    // without a checkout or files.
    opened: openedOf(model, facts, words.opened),
    // The history in time page: the releases reachable from the pin, oldest first, each with its commits and
    // files; none without a checkout or a release reachable from the pin.
    history: historyOf(input.history, words.history),
    // The change between two pins: the pin and the release before it, each part's files kept, altered, added and
    // removed with its bytes at the two pins; none without a checkout or an earlier release.
    change: changeOf(model, input.change, words.change),
    // What the whole edition cannot verify at the pin, counted, with the words that say it.
    unverified: unverifiedWords(input.unverified?.edition),
  };
}
