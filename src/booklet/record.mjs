import { BANDS } from "../facts/ages.mjs";
import { wordsOf } from "../locale.mjs";
import { filesOf, shortRevision, shortRevisions, two } from "../names.mjs";
import { refuse } from "../refusal.mjs";
import { bookletWordsOf } from "./words.mjs";

/**
 * The portrait booklet's record: what its pages say, from the model and the delivery's data, in the order the booklet
 * reads (DESIGN.md of the portrait design, "The pages, in order"). The figures are composed apart and named here by
 * file; the class `booklet.typ` sets the pages from this record and nothing else.
 */

/**
 * The overview's statement as the booklet draws it down the page: its claim, its lead, and the course as a run of
 * steps — each step's label and words, the stations it runs in parallel, and the lines that leave a station for other
 * steps. Every label is resolved (a station or step that names a part takes the part's name) and every line's targets
 * are steps of the course, so the class draws the rails from the structure rather than searching for them. What the
 * statement carries that the chart does not draw — spurs, passes, its blocks — stays in the model for the landscape,
 * which sets it; the portrait's one page is the course (the committee's decision of 2026-12-09, 6).
 * @param {any} overview
 * @param {Map<string, any>} byId
 */
function overviewOf(overview, byId) {
  if (!overview) return null;
  const course = overview.course;
  const named = (/** @type {any} */ item) => ({
    ...item,
    label: item.label ?? byId.get(item.part)?.label ?? item.part ?? item.id,
  });
  // A station keeps its own name and words, and a station that runs branches keeps theirs: a lane is named by its
  // own label even where it splits.
  const station = (/** @type {any} */ item) => ({
    ...named(item),
    ...(item.branches ? { branches: item.branches.map(named) } : {}),
  });
  const steps = course.steps.map((/** @type {any} */ step) => ({
    ...named(step),
    stations: (step.stations ?? []).map(station),
  }));
  // Every point a line can start from or reach: a step, or a station of a step.
  const holders = new Map();
  for (const step of steps) {
    holders.set(step.id, step.id);
    for (const one of step.stations)
      for (const point of one.branches ?? [one]) holders.set(point.id, step.id);
  }
  // A line joins the station it leaves to the steps it reaches; a line whose ends the course does not name is kept
  // with the names the course gives, as the statement writes them.
  const lines = (course.lines ?? []).map((/** @type {any} */ line) => ({
    label: line.label,
    from: line.from,
    to: [...new Set(line.to.map((/** @type {string} */ id) => holders.get(id) ?? id))],
  }));
  return { claim: overview.claim, lead: overview.lead, course: { steps, lines } };
}

/**
 * The value most of `values` take, the least of them where two are taken as often.
 * @param {number[]} values
 * @returns {number}
 */
function modeOf(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].sort(([a, na], [b, nb]) => nb - na || a - b)[0][0];
}

/**
 * The record of one work's booklet.
 * @param {{ model: any, data: any, figures: Map<string, import("./figures.mjs").BookletFigure | null>,
 *   views: readonly { id: string }[], publisher: { name: string, version: string } }} input
 */
export function bookletRecord({ model, data, figures, views, publisher }) {
  const locale = model.locale ?? "en";
  const words = wordsOf(locale);
  const own = bookletWordsOf(locale);
  const measures = words.measures;
  const band = measures["file-age-band"];
  const days = BANDS.spans.map((span) => span / 86400);
  const byId = new Map(model.components.map((component) => [component.id, component]));
  // A group the plan draws as a node is a part the chapter must describe too: its label, and the parts it holds.
  const groupById = new Map(
    (model.groups ?? []).map((group) => [
      group.id,
      {
        id: group.id,
        label: group.label,
        kind: null,
        group: true,
        details: { [words.includes]: (group.members ?? []).map((id) => byId.get(id)?.label ?? id) },
        files: [],
      },
    ]),
  );
  const partById = new Map([...groupById, ...byId]);
  const viewsOf = new Map();
  const membersOf = new Map(
    views.map((view) => {
      const stated = model.views.find((one) => one.id === view.id) ?? view;
      return [view.id, stated.members ?? (stated.tiers ?? []).flatMap((tier) => tier.members)];
    }),
  );
  for (const [id, members] of membersOf)
    for (const part of members) viewsOf.set(part, [...(viewsOf.get(part) ?? []), id]);
  // A view's figure draws a card for every part the view holds, so that an entry's card and the page's entry are the
  // same part. A figure that leaves one out would send the reader to a card that is not there; the record refuses it.
  for (const [id, members] of membersOf) {
    const cards = figures.get(id)?.cards;
    if (!cards?.length) continue;
    const drawn = new Set(cards.map((card) => card.id));
    const missing = [...new Set(members)].filter((part) => !drawn.has(part));
    if (missing.length)
      refuse(
        "booklet_figure_cards_mismatch",
        `The figure of view ${id} draws no card for ${missing.join(", ")}, which the view holds.`,
      );
  }
  // A part is described on every view page that shows it, and once in the parts chapter.
  // A part that names no kind carries the model's word for a component, and a group node the word for a group.
  const kindLabel = (/** @type {any} */ component) =>
    component.group ? words.group : (model.kinds?.[component.kind]?.label ?? words.component);
  // Every card of a view's figure carries its number (set by figures.mjs, as the number on its disc): one series
  // in the figure's reading order. A view without a figure numbers no part.
  const numberOn = new Map(
    [...figures.entries()].map(([id, figure]) => [
      id,
      figure ? new Map(figure.cards.map((card) => [card.id, card.number])) : null,
    ]),
  );
  // The raw model states a detail's value as one text or as a list of texts, and the class sets one text for each, so a
  // list is joined as the language joins the values of a detail (`detailText` in locale.mjs).
  const detailsOf = (/** @type {Record<string, string | string[]> | undefined} */ details) =>
    Object.entries(details ?? {}).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(words.comma) : value,
    ]);
  const shown = views.map((view, at) => {
    const stated = model.views.find((one) => one.id === view.id) ?? view;
    const members = new Set(membersOf.get(view.id));
    const step = model.overview?.course?.steps.find((one) => one.view === view.id);
    const figure =
      (figures.get(view.id) && {
        ...figures.get(view.id),
        // A figure is an image in a tagged PDF, so it carries its alt text: the view's title and question.
        alt: own.figure(stated.title, stated.question),
      }) ??
      null;
    // The view's relations in the order its figure reads, top to bottom and left to right by the cards they leave and
    // reach, so the table under the figure says them in the order the figure shows them; the model's order where a view
    // has no figure.
    const where = new Map((figure?.cards ?? []).map((card) => [card.id, [card.y, card.x]]));
    const place = (/** @type {string} */ id) => where.get(id) ?? [Infinity, Infinity];
    const before = (/** @type {string} */ a, /** @type {string} */ b) =>
      place(a)[0] - place(b)[0] || place(a)[1] - place(b)[1];
    const relations = model.relations
      .filter((relation) => members.has(relation.from) && members.has(relation.to))
      .sort((a, b) => before(a.from, b.from) || before(a.to, b.to))
      .map((relation) => ({
        from: { id: relation.from, label: partById.get(relation.from)?.label ?? relation.from },
        to: { id: relation.to, label: partById.get(relation.to)?.label ?? relation.to },
        what: relation.label ?? null,
      }));
    return {
      id: view.id,
      number: two(at + 1),
      title: stated.title,
      question: stated.question,
      summary: shortRevisions(stated.summary) ?? null,
      // A step names itself by its label or, as the course's own steps do, by the part it names: the schema lets a
      // step carry either, and the class reads this label on every step it sets.
      step: step
        ? {
            id: step.id,
            label: step.label ?? partById.get(step.part)?.label ?? step.part ?? step.id,
          }
        : null,
      figure,
      relations,
      // The parts this page sets: every part the view holds, in the figure's reading order where the figure states
      // one, so the page stands on what its own figure shows and a light view has less paper to itself.
      shown: [...members]
        .sort((a, b) => place(a)[0] - place(b)[0] || place(a)[1] - place(b)[1])
        .map((part) => partById.get(part))
        .filter(Boolean)
        .map((component) => ({
          id: component.id,
          label: component.label,
          kind: kindLabel(component),
          number: numberOn.get(view.id)?.get(component.id) ?? null,
          details: detailsOf(component.details),
        })),
    };
  });
  // A kind without a label is named by its id, as the product's normalized model names it (`model/normalize.mjs`);
  // the built record reads that model instead of repeating its defaults.
  const entryOf = (/** @type {any} */ component) => ({
    id: component.id,
    label: component.label,
    details: detailsOf(component.details),
    uses: model.relations
      .filter((relation) => relation.from === component.id)
      .map((relation) => ({
        id: relation.to,
        label: partById.get(relation.to)?.label ?? relation.to,
        what: relation.label,
      })),
    usedBy: model.relations
      .filter((relation) => relation.to === component.id)
      .map((relation) => ({
        id: relation.from,
        label: partById.get(relation.from)?.label ?? relation.from,
        what: relation.label,
      })),
    views: viewsOf.get(component.id) ?? [],
  });
  // Every part a card can name gets an entry: the model's kinds in their declared order, the parts that name no
  // kind, and the plan's group nodes — so no card points at a part the chapter does not set.
  const kindGroups = Object.entries(model.kinds ?? {})
    .map(([id, kind]) => ({
      id,
      label: kind.label ?? id,
      parts: model.components.filter((component) => component.kind === id).map(entryOf),
    }))
    .filter((kind) => kind.parts.length);
  const unkinded = model.components.filter((component) => !model.kinds?.[component.kind]);
  const kinds = [
    ...kindGroups,
    ...(unkinded.length
      ? [{ id: "component", label: words.component, parts: unkinded.map(entryOf) }]
      : []),
    ...(groupById.size
      ? [{ id: "group", label: words.group, parts: [...groupById.values()].map(entryOf) }]
      : []),
  ];
  const pin = data.pin ?? {};
  const files = filesOf(model.id);
  return {
    locale,
    unspaced: ["zh-CN", "zh-TW"].includes(locale),
    words: own,
    key: {
      ages: [band.newest(days[0]), band.middle(days[0], days[1]), band.oldest(days[1])],
      since: measures["pin-date"](null),
      size: measures["owned-bytes"]("100 KB"),
      cited: measures["cited-files"],
      outside: words.outside,
      boundary: model.repository?.name ?? model.title,
    },
    work: {
      title: model.title,
      question: model.question,
      // A work that states no summary sets a null one: the class reads `w.summary` on every page it sets, and every
      // other optional field of the work falls back to null here for the same reason.
      summary: shortRevisions(model.summary) ?? null,
      scope: shortRevisions(model.scope) ?? null,
      limits: (model.limits ?? []).map(shortRevisions),
      repository: pin.repository?.name ?? model.repository?.name ?? null,
      url: pin.repository?.url ?? model.repository?.url ?? null,
      release: pin.release ?? null,
      commit: shortRevision(pin.repository?.revision ?? model.repository?.revision ?? ""),
      date: pin.date ?? null,
      editors: (model.editors ?? []).map((editor) => editor.name),
      license: model.license ?? null,
      publisher: `Architecture Publisher ${publisher.version}`,
    },
    files: {
      [bookletWordsOf(locale).landscape]: files.plates,
      [bookletWordsOf(locale).page]: files.page,
      [bookletWordsOf(locale).data]: files.data,
    },
    overview: overviewOf(model.overview, partById),
    // The key's sample card, drawn as the figures draw one: the size most of their cards take and the type they stand
    // in, so a reader learns the card the page actually sets (the committee's decision of 2026-12-09, 8).
    card: (() => {
      const drawn = [...figures.values()].flatMap((figure) => figure?.cards ?? []);
      if (!drawn.length) return null;
      const typed = [...figures.values()].flatMap((figure) => (figure?.type ? [figure.type] : []));
      if (!typed.length) return null;
      return {
        width: modeOf(drawn.map((card) => card.w)),
        height: modeOf(drawn.map((card) => card.h)),
        name: modeOf(typed.map((one) => one.name)),
        kind: modeOf(typed.map((one) => one.kind)),
      };
    })(),
    // The key's lines, drawn as the figures draw them: the rows of the table of lines any figure draws, and a
    // relation's line, plain and into the hub, at the arrowhead most figures draw (the holder, 2026-12-09:
    // 「图例中剪头对齐不对」). A line's stroke is the table's at every step; only its arrowhead grows with the step.
    lines: [...new Set([...figures.values()].flatMap((figure) => figure?.lines ?? []))],
    wire: (() => {
      const wires = [...figures.values()].flatMap((figure) => (figure?.wire ? [figure.wire] : []));
      if (!wires.length) return null;
      const arrow = modeOf(wires.map((wire) => wire.plain.arrow));
      return wires.find((wire) => wire.plain.arrow === arrow) ?? null;
    })(),
    views: shown,
    kinds,
  };
}
