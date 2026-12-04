import { BANDS } from "../facts/ages.mjs";
import { wordsOf } from "../locale.mjs";
import { filesOf, shortRevision, two } from "../names.mjs";
import { refuse } from "../refusal.mjs";
import { bookletWordsOf } from "./words.mjs";

/**
 * The portrait booklet's record: what its pages say, from the model and the delivery's data, in the order the booklet
 * reads (DESIGN.md of the portrait design, "The pages, in order"). The figures are composed apart and named here by
 * file; the class `booklet.typ` sets the pages from this record and nothing else.
 */

/**
 * The overview's statement as the booklet draws it down the page: every label resolved (a station or step that names
 * a part takes the part's name), every count of tracks spelled, and what the statement says of one point of the
 * course (a line to other points, a spur beside it, a label on the stretch after it, the parallel tracks it starts)
 * attached to the step that holds that point.
 * @param {any} overview
 * @param {Map<string, any>} byId
 * @param {string} locale
 */
function overviewOf(overview, byId, locale) {
  if (!overview) return null;
  const course = overview.course;
  const named = (item) => ({
    ...item,
    label: item.label ?? byId.get(item.part)?.label ?? item.part ?? item.id,
  });
  const station = (item) => (item.branches ? { branches: item.branches.map(named) } : named(item));
  const steps = course.steps.map((step) => ({
    ...named(step),
    stations: (step.stations ?? []).map(station),
  }));
  const points = steps.map((step) => [
    step.id,
    ...step.stations.flatMap((one) => (one.branches ? one.branches.map((b) => b.id) : [one.id])),
  ]);
  const holder = (id) => points.findIndex((ids) => ids.includes(id));
  const labelOf = (id) => {
    for (const step of steps) {
      if (step.id === id) return step.label;
      for (const one of step.stations)
        for (const s of one.branches ?? [one]) if (s.id === id) return s.label;
    }
    return id;
  };
  const tracks = (value) =>
    Array.isArray(value)
      ? value.join(" · ")
      : locale.startsWith("zh")
        ? `${value} 条并行`
        : `${value} tracks`;
  const at = steps.map(() => ({ lines: [], spurs: [], passes: [], tracks: [], within: false }));
  for (const line of course.lines ?? [])
    at[holder(line.from)]?.lines.push({
      label: line.label,
      from: labelOf(line.from),
      to: line.to.map(labelOf),
    });
  for (const spur of course.spurs ?? []) at[holder(spur.at)]?.spurs.push(named(spur));
  for (const pass of course.passes ?? [])
    at[holder(pass.after)]?.passes.push({ label: pass.label, after: labelOf(pass.after) });
  for (const stretch of course.parallel ?? []) {
    const [from, to] = [holder(stretch.from), holder(stretch.to)];
    at[from]?.tracks.push(tracks(stretch.tracks));
    for (let i = from; i >= 0 && i < to; i++) at[i].within = true;
  }
  return {
    claim: overview.claim,
    lead: overview.lead,
    course: { steps: steps.map((step, i) => ({ ...step, ...at[i] })), text: course.text ?? null },
    blocks: (overview.blocks ?? []).map((block) => ({
      ...block,
      stations: (block.stations ?? []).map(named),
      pass: block.pass ? { ...block.pass } : null,
      aside: block.aside ? { ...block.aside } : null,
    })),
  };
}

/**
 * The record of one work's booklet.
 * @param {{ model: any, data: any, figures: Map<string, { file: string, width: number, height: number,
 *   cards: Array<{ id: string, x: number, y: number, w: number, h: number }> } | null>,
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
  // A part is described once, on the first view that shows it; a later view names it with that view's number.
  const kindLabel = (/** @type {string} */ id) => model.kinds?.[id]?.label ?? id;
  // The raw model states a detail's value as one text or as a list of texts, and the class sets one text for each, so a
  // list is joined as the language joins the values of a detail (`detailText` in locale.mjs).
  const detailsOf = (/** @type {Record<string, string | string[]> | undefined} */ details) =>
    Object.entries(details ?? {}).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(words.comma) : value,
    ]);
  const firstOf = new Map();
  for (const [id, members] of membersOf)
    for (const part of members) if (!firstOf.has(part)) firstOf.set(part, id);
  const numberOf = new Map(views.map((view, at) => [view.id, two(at + 1)]));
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
        from: { id: relation.from, label: byId.get(relation.from)?.label ?? relation.from },
        to: { id: relation.to, label: byId.get(relation.to)?.label ?? relation.to },
        what: relation.label ?? null,
      }));
    return {
      id: view.id,
      number: two(at + 1),
      title: stated.title,
      question: stated.question,
      summary: stated.summary ?? null,
      step: step ? { id: step.id, label: step.label } : null,
      figure,
      relations,
      // The parts whose details this page carries (first shown here, in the figure's reading order where the figure
      // states one) and the parts it names only, with the page that describes them.
      shown: [...members]
        .filter((part) => firstOf.get(part) === view.id)
        .sort((a, b) => place(a)[0] - place(b)[0] || place(a)[1] - place(b)[1])
        .map((part) => byId.get(part))
        .filter(Boolean)
        .map((component) => ({
          id: component.id,
          label: component.label,
          kind: kindLabel(component.kind),
          details: detailsOf(component.details),
        })),
      alsoOn: [...members]
        .filter((part) => firstOf.get(part) !== view.id)
        .sort((a, b) => place(a)[0] - place(b)[0] || place(a)[1] - place(b)[1])
        .map((part) => ({
          id: part,
          label: byId.get(part)?.label ?? part,
          page: numberOf.get(firstOf.get(part)) ?? null,
        })),
    };
  });
  // A kind without a label is named by its id, as the product's normalized model names it (`model/normalize.mjs`);
  // the built record reads that model instead of repeating its defaults.
  const kinds = Object.entries(model.kinds ?? {})
    .map(([id, kind]) => ({
      id,
      label: kind.label ?? id,
      parts: model.components
        .filter((component) => component.kind === id)
        .map((component) => ({
          id: component.id,
          label: component.label,
          details: detailsOf(component.details),
          files: component.files ?? [],
          uses: model.relations
            .filter((relation) => relation.from === component.id)
            .map((relation) => ({
              id: relation.to,
              label: byId.get(relation.to)?.label ?? relation.to,
              what: relation.label,
            })),
          usedBy: model.relations
            .filter((relation) => relation.to === component.id)
            .map((relation) => ({
              id: relation.from,
              label: byId.get(relation.from)?.label ?? relation.from,
              what: relation.label,
            })),
          views: viewsOf.get(component.id) ?? [],
        })),
    }))
    .filter((kind) => kind.parts.length);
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
      summary: model.summary,
      scope: model.scope ?? null,
      limits: model.limits ?? [],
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
      [bookletWordsOf(locale).landscape]: files.edition,
      [bookletWordsOf(locale).page]: files.page,
      [bookletWordsOf(locale).data]: files.data,
    },
    overview: overviewOf(model.overview, byId, locale),
    views: shown,
    kinds,
  };
}
