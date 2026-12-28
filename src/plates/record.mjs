import {
  OVERVIEW_KEY,
  filesOf,
  plateKey,
  shortRevisions,
  shortRevision,
  stagedPlate,
  two,
} from "../names.mjs";
import { HOUSE, plateFrame } from "../house.mjs";
import { wordsOf } from "../locale.mjs";
import { backOf } from "./back.mjs";
import { changeOf } from "./change.mjs";
import { carrierWordsOf } from "./carrier-words.mjs";
import { historyOf } from "./history.mjs";
import { generalNotesOf } from "./notes-of.mjs";
import { openedOf } from "./opened.mjs";
import { notebookOf } from "./notebook.mjs";
import { swissOf } from "./swiss.mjs";
import { terminalOf } from "./terminal.mjs";
import { STYLE_WORD } from "./style-words.mjs";
import { whereaboutsOf } from "./whereabouts.mjs";
import { platesWordsOf } from "./words.mjs";
import { partKey, readingOf } from "./record/reading.mjs";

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
    const order = a[index].run.localeCompare(b[index].run, locale, {
      numeric: true,
    });
    if (order !== 0) return order;
  }
  if (a.length !== b.length) return a.length - b.length;
  return one < other ? -1 : one > other ? 1 : 0;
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
  // The house's name of the model's page style in the model's language: Chinese for a Chinese model, English otherwise.
  const styleName =
    HOUSE.styles[model.style ?? Object.keys(HOUSE.styles)[0]].name[
      (model.locale ?? "en").startsWith("zh") ? "zh-CN" : "en"
    ];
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
    number: labels.number,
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
      {
        label: labels.sheetNumber,
        value: labels.of(pages[index], two(pages.length)),
      },
      { label: labels.revision, value: revision ?? "—" },
      { label: labels.date, value: date ?? "—" },
      { label: labels.scale, value: labels.notToScale },
      { label: labels.license, value: model.license ?? "—" },
      { label: labels.drawn, value: `archpub ${publisher}` },
      { label: STYLE_WORD[model.locale] ?? STYLE_WORD.en, value: styleName },
    ],
    accepted: labels.accepted,
  };
}

/**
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
  const styleName =
    HOUSE.styles[model.style ?? Object.keys(HOUSE.styles)[0]].name[
      (model.locale ?? "en").startsWith("zh") ? "zh-CN" : "en"
    ];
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
  const groupWord = wordsOf(model.locale).group;
  // The plate a group's own view opens on, by the group's id: a view that bundles a group card names it, and the
  // expansion names the card and the sheet it opens.
  const expansionOf = new Map(
    plates.flatMap((one) => (one.origin === "group" ? [[one.views[0], two(one.page)]] : [])),
  );
  const plateRecords = plates.map((plate, index) => {
    const number = two(plate.page);
    const id = plate.views[0];
    const source =
      plate.origin === "group"
        ? plates.find((one) => one.views[0] !== id && (one.bundles ?? []).includes(id))
        : undefined;
    const opened = source
      ? {
          code: (source.codes ?? []).find((/** @type {any} */ one) => one.id === id)?.code ?? null,
          sheet: two(source.page),
        }
      : null;
    // A section's schedule of parts: each part this sheet draws, its part number, its name, its kind and how many
    // files it claims at the pin. The drawing sheet's schedule prints no file (the index keeps them); a style whose
    // reading column tables the parts prints the count, and the accent where it is none.
    const schedule = (plate.codes ?? []).map((code) => {
      const component = model.components.find((/** @type {any} */ one) => one.id === code.id);
      // A group card stands for its members' files together, as its strip does (src/facts/plates.mjs).
      const group = model.groups.find((/** @type {any} */ one) => one.id === code.id);
      const claimed = component ? [code.id] : (group?.members ?? []);
      const opens = group ? (expansionOf.get(code.id) ?? null) : null;
      return {
        code: code.code,
        x: code.x,
        y: code.y,
        item: component?.label ?? group?.label ?? code.id,
        // A group card's kind is the group's word, with the plate that expands it where one does (`group → 04`), as
        // the card's own caption reads it.
        kind: !group
          ? (model.kinds.find(({ id }) => id === component?.kind)?.label ?? null)
          : opens
            ? words.sheet.groupOn(opens)
            : groupWord,
        files: claimed.reduce((count, id) => count + facts.owned(id).length, 0),
      };
    });
    return {
      key: plateKey(plate.page),
      number,
      views: plate.views,
      // Where its figure stands on the page, in points, and the scale it is drawn at (src/house.mjs).
      frame: plateFrame(plate, HOUSE),
      // Whether the view's summary, or its table of files, stands beside the figure without notes.
      beside: plate.reading === "set",
      extent: plate.extent,
      // The samples its page's key sets.
      samples: plate.samples ?? [],
      // A sheet sets its view's summary as its general notes instead, and reads the same field.
      summary: plate.summary ?? null,
      // Its parts' notes beside the figure, with the summary at their head, or under it, as the engine set them; and
      // the discs that number their cards, in the figure's px.
      notes: plate.notes ?? null,
      discs: plate.discs ?? [],
      sheet: {
        ...sheetOf({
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
        // A group's expansion names the card it opens and the sheet that card stands on: `Expands S2 on sheet 03`.
        expands: opened && opened.code ? words.sheet.expands(opened.code, opened.sheet) : null,
        expandsKey: opened ? plateKey(source.page) : null,
      },
      // The Swiss page's record: its statements, counts, key and foot.
      swiss: swissOf({
        plate,
        model,
        words,
        facts,
        drawn: drawn[index],
        release,
        short,
        date,
        publisher: input.publisher,
      }),
      // The notebook page's record: the summary on its sticky note, its key and its foot.
      notebook: notebookOf({
        plate,
        number,
        total: plates.length,
        model,
        words,
        release,
        short,
        date,
        publisher: input.publisher,
      }),
      // The terminal page's record: the facts line, the paths list, the counts of the status bar and its foot.
      terminal: terminalOf({
        plate,
        number,
        total: plates.length,
        model,
        words,
        facts,
        drawn: drawn[index],
        release,
        short,
        date,
        publisher: input.publisher,
      }),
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
      file: stagedPlate(plate.page),
      title: plate.title,
      question: plate.question,
      back: input.overview ? backOf(model, plate.views, plate.title, words.overview) : null,
      alt: words.plate(number, plate.title, plate.question),
      runs: plate.runs,
      // A kind's mark is its icon; every other mark is its legend entry as the plate drew it, so the house class
      // sets each sample (a band's dye, a strip's length, a count) at the plate's own scale.
      marks: plate.legend.map((entry) =>
        entry.icon
          ? {
              label: entry.label,
              artwork: icons.artwork(entry.icon),
              color: entry.color,
            }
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
  // The repository section: the four pages that ask their questions of the repository at the pin. Each present
  // page is stamped with its section label and the label a continuation carries, and stands in the contents under
  // its section number (structure 1, the opened part 2, history 3, change 4 of 4).
  const carrierWords = carrierWordsOf(model.locale);
  const whereaboutsPage = whereaboutsOf(model, facts, words.whereabouts);
  const openedPage = openedOf(model, facts, words.opened);
  const historyPage = historyOf(model, input.history, words.history);
  const changePage = changeOf(model, input.change, words.change);
  const carriers = {};
  const carrierOrder = [];
  const addCarrier = (key, number, title, question, page) => {
    const entry = {
      key,
      number: carrierWords.row(number),
      section: carrierWords.section(number),
      continued: carrierWords.continued(number),
      title,
      question,
    };
    carriers[key] = entry;
    carrierOrder.push(key);
    if (page) Object.assign(page, { section: entry.section, continued: entry.continued });
  };
  if (whereaboutsPage)
    addCarrier(
      "archpub-whereabouts",
      1,
      whereaboutsPage.title,
      whereaboutsPage.question,
      whereaboutsPage,
    );
  if (openedPage && openedPage.length)
    addCarrier("archpub-opened", 2, words.opened.heading, openedPage[0].question, null);
  if (historyPage)
    addCarrier("archpub-history", 3, historyPage.title, historyPage.question, historyPage);
  if (changePage)
    addCarrier("archpub-change", 4, changePage.title, changePage.question, changePage);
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
            .map(({ label, to }) => ({
              label,
              key: partKey(to),
              other: labelOf(to),
            })),
        ),
        in: once(
          model.relations
            .filter(({ to }) => to === component.id)
            .map(({ label, from }) => ({
              label,
              key: partKey(from),
              other: labelOf(from),
            })),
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
    style: { label: STYLE_WORD[model.locale] ?? STYLE_WORD.en, name: styleName },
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
      plateCount: carrierOrder.length
        ? `${words.plateCount(plates.length)} · ${carrierWords.questions(carrierOrder.length)}`
        : words.plateCount(plates.length),
      index: words.index,
      indexLead: words.indexLead,
      attached: words.attached,
      foot: short ? words.foot(model.title, release, short, date) : model.title,
    },
    plates: plateRecords,
    reading: readingOf(input.reading, plates, words.guide, facts, model.locale),
    // The repository's structure: where each part's files stand at the pin; none without a checkout or files.
    whereabouts: whereaboutsPage,
    // The opened part page's candidates, most touched first: each one's files and the relations touching it; none
    // without a checkout or files.
    opened: openedPage,
    // The history in time page: the releases reachable from the pin, oldest first, each with its commits and
    // files; none without a checkout or a release reachable from the pin.
    history: historyPage,
    // The change between two pins: the pin and the release before it, each part's files kept, altered, added and
    // removed with its bytes at the two pins; none without a checkout or an earlier release.
    change: changePage,
    // The repository section's pages present, keyed by heading label, in the order they stand.
    carriers,
    carrierOrder,
    // What the whole edition cannot verify at the pin, counted, with the words that say it.
    unverified: unverifiedWords(input.unverified?.edition),
  };
}
