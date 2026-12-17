import { lanePitch, laneReserve } from "../layout/corridors.mjs";
import { layoutView, placementOf } from "../layout/grid.mjs";
import { trunkable } from "../layout/placement.mjs";
import { ROW_LIMIT, lonesMoved, outsideApart, viewRows, wrapRows } from "../layout/rows.mjs";
import { presentation } from "../kinds.mjs";
import { wordsOf } from "../locale.mjs";
import { drawFigure } from "./figure.mjs";
import { justify } from "./justify.mjs";
import { partBoxes } from "./part.mjs";
import { POSTER, cased, figureMetrics, figureStyles, ringLabelOf } from "./tokens.mjs";

/**
 * One plate: one view's figure in the plates' body. The plate tries every
 * type step and row wrapping, lays each out with cards as large as their text
 * and no larger, deepens the channels between its rows toward the body's height
 * and orders the candidates as figures. No card is stretched to fill the body:
 * a card is as large as its content and its type step make it.
 */

/** Row wrappings tried for every view, widest first. */
const LIMITS = Object.freeze([ROW_LIMIT, 4, 3, 2, 1]);

/**
 * Every distinct set of rows a plate tries for a view: its rows wrapped at each
 * limit, and for rows that follow its relations, the flatter rows the row engine
 * draws when a further row costs more, so a chain of single cards can run along
 * a row of a wide plate instead of down a column of its own. Each set keeps the
 * limit and shape that produced it, for the manifest. Rows that follow its
 * relations are also offered as the engine layers them under each narrower limit
 * but one card a row, which wrapping already reaches, a card set at another depth rather than a wide row cut
 * (`bounded`), and every set with its lone cards set in a neighbouring row (`lonesMoved`),
 * naming the cards it `moved`; these are a plate's further sets, which it lays out
 * only for the figure it draws in its box (src/poster/compose/rank.mjs). Each set says whether its rows give a
 * trunk (`trunk`, placement.mjs). `limits` are the wrappings a frame tries, widest first: the plate's own, or a
 * narrow frame's, whose widest is the most cards its width holds a row (portrait-figure.mjs), and whose further sets
 * also set its parts outside the system in rows of their own (`outsideApart`).
 * @param {any} model
 * @param {import("../plan/views.mjs").View} view
 * @param {readonly number[]} [limits]
 * @returns {Array<{ rows: import("../layout/rows.mjs").Row[], limit: number, flat: boolean,
 *   moved?: string[], bounded?: boolean, trunk: boolean }>}
 */
function wrappingsOf(model, view, limits = LIMITS) {
  if (!wrappings.has(view)) wrappings.set(view, new Map());
  const known = wrappings.get(view);
  const key = limits.join(",");
  if (!known.has(key)) known.set(key, wrappingsUnder(model, view, limits));
  return known.get(key);
}

/**
 * The sets of rows of `wrappingsOf` under one list of limits, derived once.
 * @param {any} model
 * @param {import("../plan/views.mjs").View} view
 * @param {readonly number[]} limits
 * @returns {ReturnType<typeof wrappingsOf>}
 */
function wrappingsUnder(model, view, limits) {
  const [widest] = limits;
  const bounds = limits.slice(1).filter((limit) => limit > 1);
  // The row engine asks about components by id, so the predicate answers by id.
  const components = new Map(view.components.map((component) => [component.id, component]));
  const outside = (id) => {
    const component = components.get(id);
    return component === undefined ? false : presentation(model, component).outside;
  };
  const relations = view.relations.filter(({ from, to }) => from !== to);
  const shapes = view.tiers ? [false] : [false, true];
  const seen = new Set();
  // A set a moved card reaches is offered once whatever the order of the cards within a row, since placement orders
  // them; the engine's own sets keep theirs.
  const unordered = new Set();
  /** @type {ReturnType<typeof wrappingsOf>} */
  const out = [];
  const offer = (
    /** @type {import("../layout/rows.mjs").Row[]} */ rows,
    /** @type {number} */ limit,
    /** @type {boolean} */ flat,
    /** @type {{ moved?: string[], bounded?: boolean }} */ further = {},
  ) => {
    const key = JSON.stringify(rows.map(({ members }) => members));
    const sorted = JSON.stringify(rows.map(({ members }) => members.toSorted()));
    if (seen.has(key) || (further.moved && unordered.has(sorted))) return;
    seen.add(key);
    unordered.add(sorted);
    const trunk = trunkable(
      rows.map(({ members }) => members),
      relations,
    );
    out.push({ rows, limit, flat, ...further, trunk });
  };
  for (const flat of shapes) {
    const rows = viewRows(view, widest, outside, { flat });
    for (const limit of limits) offer(wrapRows(rows, limit), limit, flat);
  }
  if (!view.tiers) {
    for (const flat of shapes)
      for (const limit of bounds)
        offer(wrapRows(viewRows(view, limit, outside, { flat }), limit), limit, flat, {
          bounded: true,
        });
    for (const { rows, limit, flat, bounded } of [...out])
      for (const set of lonesMoved(rows, view.relations, limit))
        offer(set.rows, limit, flat, { moved: set.moved, ...(bounded ? { bounded } : {}) });
    // A narrow frame's sets also set its parts outside the system apart from those inside (`outsideApart`).
    if (limits !== LIMITS)
      for (const { rows, limit, flat, bounded } of [...out]) {
        const set = outsideApart(rows, relations, outside);
        if (set)
          offer(set.rows, limit, flat, { moved: set.moved, ...(bounded ? { bounded } : {}) });
      }
  }
  return out;
}

/**
 * The code of a layout refusal, or null for any other error: a refusal names a
 * candidate the engine cannot lay out, and every other error is a fault.
 * @param {unknown} error
 * @returns {string | null}
 */
function refusedLayout(error) {
  const code = /** @type {{ code?: unknown }} */ (error)?.code;
  return typeof code === "string" && code.startsWith("layout_") ? code : null;
}

/**
 * Wrappings already derived, per planned view, and layouts, per style and
 * planned view: a style sizes the boxes a layout places.
 */
const wrappings = new WeakMap();
const layouts = new WeakMap();

/**
 * The layout of one set of rows at one type step and field width. A layout's
 * placement and channel routing depend on nothing else — not on the body or
 * where the figure is drawn — so every composition that asks again for the
 * same style, view, rows, step, width and centring reuses it.
 * @returns {{ layout?: any, error?: any }}
 */
function layoutFor(style, view, rows, metrics, key, boundaryName) {
  if (!layouts.has(style)) layouts.set(style, new WeakMap());
  const styled = layouts.get(style);
  if (!styled.has(view)) styled.set(view, new Map());
  const known = styled.get(view);
  if (!known.has(key)) {
    try {
      const placement = placementOf(view, rows, metrics);
      known.set(key, { layout: layoutView(view, metrics, { rows, placement, boundaryName }) });
    } catch (error) {
      if (!refusedLayout(error)) throw error;
      known.set(key, { error });
    }
  }
  return known.get(key);
}

/**
 * The layout metrics of one plate. The field bounds the boxes and their regions
 * set their width; every box keeps its content height, so the figure reports
 * how large it really is. Every part is one card, with the regions it has the facts for.
 */
function candidateMetrics(input) {
  const { model, view, typefaces, styles, metrics, field, style, details, caption, trunked } =
    input;
  const { card, wire } = metrics;
  const narrow = input.portrait ? narrowOf(input) : null;
  const spacing = narrow ? narrow.spacing : metrics.spacing;
  const words = wordsOf(model.locale);
  const boxes = partBoxes({ model, typefaces, styles, card, style, details, caption });
  // A card is the house's card in either frame: at least the house's smallest card and at least as wide as its own
  // longest line (`narrowest`, placement.mjs). A frame too narrow for that sets fewer columns, never narrower cards; a
  // figure that spreads its cards in columns draws each at that width.
  const minWidth = card.minimumWidth;
  return {
    // The field already excludes the tier-label column, so it is the content width.
    contentWidth: () => field.width,
    // A page's figure fills its field: every card takes the whole of its column (grid.mjs).
    fillColumns: Boolean(input.portrait),
    card: {
      minWidth,
      least: boxes.least(view.components),
      // No box is wider than the view's widest box at its natural width.
      maxWidth: Math.min(
        card.maximumWidth,
        field.width - 2 * spacing.inset,
        Math.max(minWidth, ...view.components.map(boxes.width)),
      ),
      natural: boxes.width,
      height: boxes.height,
      rowHeight: boxes.rowHeight,
    },
    cardText: boxes.text,
    cardRow: boxes.row,
    broken: boxes.broken,
    label: (relation, maxWidth = wire.maximumLabel) => {
      // A drawing sheet sets no relation's words on its figure, only its ring on the wire (tokens.mjs, ringLabelOf).
      const ringed = ringLabelOf(style, relation);
      if (ringed) return ringed;
      const width = Math.min(maxWidth, wire.maximumLabel);
      const lines = [
        ...typefaces
          .wrap(cased(relation.label, styles.edge), width, styles.edge)
          .map((text) => ({ text, role: "label" })),
        ...relation.details.flatMap(([key, values]) =>
          typefaces
            .detailLines(words, key, values, width, styles.edgeDetail)
            .map((text) => ({ text, role: "detail" })),
        ),
      ];
      const measured = Math.max(
        ...lines.map(({ text, role }) =>
          typefaces.measure(text, role === "label" ? styles.edge : styles.edgeDetail),
        ),
      );
      return {
        width: Math.ceil(measured) + 2 * wire.labelPadX,
        height: lines.length * styles.edge.line + 2 * wire.labelPadY,
        lines,
      };
    },
    external: (component) => presentation(model, component).outside,
    // The poster draws its own wires, so a long relation may run around the cards, and the relations that many wires
    // bring into one card may run on a trunk.
    lanes: true,
    trunked,
    arrow: wire.arrow,
    spacing,
    ...(narrow
      ? { sideLanes: narrow.tracks, gaps: input.portrait.gaps, heading: narrow.heading }
      : {}),
  };
}

/**
 * What a narrow frame asks of a layout beyond the plate's (portrait-figure.mjs): lanes at each side of the figure for
 * the relations that pass a row, as many a side as run through one channel, since a lane serves one relation over all
 * the channels it runs through and a relation takes the side nearer its cards, and at most the frame's `tracks` a
 * side, each one separation
 * further out than the last, the first twice two wires' separation beyond the outermost card or the boundary; the
 * inset that keeps them inside the field (`laneReserve`); a heading's band above the first row of each labelled
 * tier, a tier label's line and the paper of a label row above and below it; and its channels' bands, whose tracks
 * keep a lane's pitch apart and whose turns keep a row turn's clearance from a card they do not connect (`bandClear`):
 * its columns stand straight over one another, so a wire that turns toward a lane or a gap turns over a card, and
 * the wires that leave one card's foot together run together across its narrow column.
 * @param {{ rows: import("../layout/rows.mjs").Row[], view: any, styles: any, metrics: any,
 *   portrait: { tracks: number } }} input
 */
function narrowOf({ rows, view, styles, metrics, portrait }) {
  const { spacing } = metrics;
  const rowOf = new Map(rows.flatMap(({ members }, index) => members.map((id) => [id, index])));
  const spans = view.relations
    .flatMap(({ from, to }) => {
      const a = rowOf.get(from);
      const b = rowOf.get(to);
      return a === undefined || b === undefined ? [] : [[a, b].sort((p, q) => p - q)];
    })
    .filter(([a, b]) => b - a > 1);
  const through = rows.map(
    (_, channel) => spans.filter(([a, b]) => a <= channel && channel < b).length,
  );
  const tracks = Math.min(portrait.tracks, Math.max(0, ...through));
  const heading = rows.some(({ label }) => label) ? styles.tier.line + 2 * spacing.labelRowGap : 0;
  return {
    spacing: {
      ...spacing,
      inset: laneReserve(spacing, tracks),
      track: Math.max(spacing.track, lanePitch(spacing)),
      bandClear: spacing.turnClear,
    },
    tracks,
    heading,
  };
}

/**
 * Lay out and draw one plate: one view in one band. A candidate that cannot be
 * wired or does not fit its band is rejected with the measured reason.
 * @returns {{ made?: any, rejected?: { reason: string, value?: number, bound?: number } }}
 */
function attempt(input) {
  const { rows } = input;
  // A wrapping the engine cannot wire is one rejected candidate, not a failure
  // of the view: another wrapping or step may still compose.
  const { layout, error } = layoutFor(
    input.style,
    input.view,
    rows,
    input.metrics,
    input.key,
    input.boundaryName,
  );
  if (error) return { rejected: { reason: error.code } };
  if (layout.width > input.field.width + 1)
    return { rejected: { reason: "too_wide", value: layout.width, bound: input.field.width } };
  // Card text never breaks inside a word: a column too narrow for one of its
  // words sets "TransitionPl" over "an", which is not a label a reader can read,
  // and a path or identifier split after a slash or hyphen reads as two names.
  const broken = brokenText(input, layout);
  if (broken)
    return { rejected: { reason: broken.reason, value: broken.width, bound: broken.room } };
  // A narrow frame's card sets its name on at most the frame's lines.
  const long = input.portrait ? longName(input, layout) : null;
  if (long) return { rejected: { reason: "name_lines", value: long } };
  // A narrow frame's figure takes the height its width leaves it up to its own bound (`stretch`).
  const bound = input.portrait?.stretch ?? POSTER.channelBound;
  const deepened = justify(layout, input.field.height, { bound });
  if (deepened.height > input.field.height + 1)
    return { rejected: { reason: "too_tall", value: deepened.height, bound: input.field.height } };
  const draw = (offset) =>
    drawFigure(deepened, {
      model: input.model,
      view: input.view,
      styles: input.styles,
      metrics: input.figureMetrics,
      icons: input.icons,
      typefaces: input.typefaces,
      field: input.field,
      labelColumn: input.labelColumn ?? null,
      tierLabels: input.tierLabels ?? "column",
      offset,
      style: input.style,
      cardText: input.metrics.cardText,
      cardRow: input.metrics.cardRow,
      ...(input.portrait ? { headings: true } : {}),
    });
  // The layout centres the span of its cards. A figure whose single-card rows
  // stand off the middle of its wide rows, or whose wires run down one side, is
  // then balanced on its outline but heavy to one side, and a figure whose tier
  // labels are set beside its rows leaves the label column empty; so the figure
  // moves across its plate just far enough to bring its ink, labels included,
  // back near the plate's centre line. Labels beside their rows move with it,
  // and it may move into the label column only while no label touches it there;
  // otherwise it is balanced within its field alone.
  const column = input.labelColumn;
  const left = column ? column.x : input.field.x;
  const right = input.field.x + input.field.width;
  const bottom = input.field.y + input.field.height;
  // Tier labels are text on the lines of a rail beside the plate: nearer to
  // its text than its floor, a line of the rail reads on into a tier's name.
  const floor = column?.floor ?? left;
  const nearText = (rects) =>
    rects.some((rect) => rect.tier && rect.kind === "mass" && rect.x < floor);
  let figure = draw(0);
  const offset = balancingShift(figure.rects, { x: left, width: right - left }, coverOf(figure));
  if (offset) {
    const moved = draw(offset);
    if (labelsClear(moved.rects) && !nearText(moved.rects)) figure = moved;
    else {
      const placed = (rect) => !rect.tier;
      const within = balancingShift(
        figure.rects.filter(placed),
        input.field,
        coverOf(figure).filter(placed),
      );
      if (within) figure = draw(within);
    }
  }
  // Nothing is drawn outside the plate: its field and, for a labelled figure,
  // the column its tier labels sit in.
  const outside = coverOf(figure).find(
    (rect) =>
      rect.x < left - 2 ||
      rect.y < input.field.y - 2 ||
      rect.x + rect.width > right + 2 ||
      rect.y + rect.height > bottom + 2,
  );
  if (outside) return { rejected: { reason: "outside_field" } };
  if (nearText(figure.rects)) return { rejected: { reason: "tier_label_near_text" } };
  return { made: { rows, layout, deepened, figure } };
}

/**
 * What a drawn figure covers on its plate: its rects and, for a boundary, its
 * frame out to the outer edge of its stroke. The frame is kept out of the rects,
 * so the balance measures do not weigh it as ink; but the figure moves only as
 * far as all it covers stays on the plate, and none of it may lie outside.
 * @param {{ rects: Array<{ x: number, y: number, width: number, height: number }>,
 *   stroked?: { x: number, y: number, width: number, height: number } | null }} figure
 */
const coverOf = (figure) => (figure.stroked ? [...figure.rects, figure.stroked] : figure.rects);

/**
 * How far to move a drawn figure across its span so that the centroid of its
 * ink, its `rects`, lies within the centring tolerance of the span's centre
 * line, without anything it covers leaving the span. A figure already within
 * the tolerance keeps its outline centred. The move is a whole number of
 * pixels, rounded inward where all it covers would otherwise reach past the
 * span; a figure that no whole move keeps within the span is centred on it.
 * @param {Array<{ x: number, y: number, width: number, height: number }>} rects
 * @param {{ x: number, width: number }} field
 * @param {Array<{ x: number, y: number, width: number, height: number }>} cover
 */
function balancingShift(rects, field, cover) {
  const counted = (rect) => rect.x + rect.width > field.x;
  let mass = 0;
  let moment = 0;
  for (const rect of rects.filter(counted)) {
    const area = rect.width * rect.height;
    mass += area;
    moment += area * (rect.x + rect.width / 2);
  }
  if (!mass) return 0;
  let left = Infinity;
  let right = -Infinity;
  for (const rect of cover.filter(counted)) {
    left = Math.min(left, rect.x);
    right = Math.max(right, rect.x + rect.width);
  }
  const off = field.x + field.width / 2 - moment / mass;
  const wanted = Math.sign(off) * Math.max(0, Math.abs(off) - POSTER.centreTolerance * field.width);
  const [least, most] = [field.x - left, field.x + field.width - right];
  if (Math.ceil(least) > Math.floor(most)) return Math.round((least + most) / 2);
  return Math.max(Math.ceil(least), Math.min(Math.floor(most), Math.round(wanted)));
}

/**
 * Whether every tier label of a drawn figure keeps clear of its cards, wires
 * and relation labels.
 * @param {Array<{ x: number, y: number, width: number, height: number, tier?: boolean }>} rects
 */
function labelsClear(rects) {
  const labels = rects.filter((rect) => rect.tier);
  const others = rects.filter((rect) => !rect.tier);
  return labels.every((label) =>
    others.every(
      (other) =>
        label.x >= other.x + other.width ||
        other.x >= label.x + label.width ||
        label.y >= other.y + other.height ||
        other.y >= label.y + label.height,
    ),
  );
}

/**
 * The first part whose text breaks at the width the layout gives its box, or
 * null when every part's text fits. Text wraps only where its writing system
 * breaks a line, so every atom of a part's text must fit its line.
 * @param {any} input
 * @param {any} layout the layout, with every box's width
 * @returns {{ reason: string, id: string, width: number, room: number } | null}
 */
function brokenText(input, layout) {
  for (const component of input.view.components) {
    const broken = input.metrics.broken(component, textWidth(layout, component.id));
    if (broken) return broken;
  }
  return null;
}

/**
 * The most lines a part's name takes in a laid-out narrow figure where that is more than its frame's `nameLines`,
 * or 0.
 * @param {any} input
 * @param {any} layout the layout, with every box's width
 */
function longName(input, layout) {
  const most = Math.max(
    ...input.view.components.map(
      (component) => input.metrics.cardText(component, textWidth(layout, component.id)).name.length,
    ),
  );
  return most > input.portrait.nameLines ? most : 0;
}

/**
 * The width a laid-out card's text is set in: its own.
 * @param {any} layout
 * @param {string} id
 * @returns {number}
 */
function textWidth(layout, id) {
  return layout.cards.get(id)?.width ?? layout.card.width;
}

/**
 * Whether the captions of a laid-out plate stand in two forms: the count beside its kind on one card and under it
 * on another, at the widths the layout gives the cards.
 * @param {any} input
 * @param {any} layout the layout, with every box's width
 */
function captionsMixed(input, layout) {
  const lines = new Set();
  for (const component of input.view.components) {
    const text = input.metrics.cardText(component, textWidth(layout, component.id));
    if (text.caption.count !== null) lines.add(text.captionLines);
  }
  return lines.size > 1;
}

/** Why a candidate was too wide for its field: narrower cards may still compose it. */
const TOO_WIDE = new Set(["too_wide", "layout_row_too_wide"]);

/**
 * Every composition of one plate, best first: of its parts' compact cards, or with `details` of cards that set
 * what their parts state; at every type step, or at the `steps` given alone; of every set of rows the engine draws,
 * or with `further` of the plate's further sets alone (`wrappingsOf`). A plate's captions have one form: a
 * composition is laid out with each count beside its kind, and where a card has not the room for that line, or the
 * cards so sized are too wide for the field, it is laid out again with every count under its kind. Unless `trunks`
 * is false, each set of rows that gives a trunk is laid out with it as well as without; a layout that split its trunk
 * is the plain figure on a placement costed for a trunk, and is dropped. A narrow frame (`portrait`: its `limits`,
 * the lanes a side holds, `tracks`, the lines a card's name takes, `nameLines`, and how far its channels may deepen
 * toward the frame's height, `stretch`) lays out its own sets of rows, with lanes at the figure's sides and its tiers'
 * labels as headings (`narrowOf`). `refused`, where given, is told the
 * reason each candidate was rejected for.
 */
export function platesOf(input, plate) {
  const found = [];
  const details = input.details === true;
  for (const [index, step] of POSTER.steps.entries()) {
    if (input.steps && !input.steps.includes(index)) continue;
    const styles = figureStyles(step, input.style?.tokens?.style?.figure);
    const metrics = figureMetrics(styles);
    for (const [order, wrapping] of wrappingsOf(
      input.model,
      plate.view,
      input.portrait?.limits,
    ).entries()) {
      const { rows, limit, flat, moved, bounded } = wrapping;
      const { centring } = input;
      if (Boolean(moved || bounded) !== (input.further === true)) continue;
      // Each wrapping is drawn once with channels that take more label rows to
      // turn no wire beside another card than its own, and once without, for a
      // body that cannot hold the taller channels; and where its rows give a
      // trunk, each once with it.
      const seen = new Set();
      const trunks = input.trunks !== false && wrapping.trunk ? [false, true] : [false];
      for (const [clearTurns, trunked] of [true, false].flatMap((turns) =>
        trunks.map((trunk) => /** @type {const} */ ([turns, trunk])),
      )) {
        const candidate = (caption) => {
          const fields = {
            model: input.model,
            view: plate.view,
            typefaces: input.typefaces,
            icons: input.icons,
            styles,
            rows,
            key: `${index}|${order}|${plate.field.width}|${centring}|${clearTurns}|${details}|${caption}|${trunked}${
              input.portrait ? `|${input.portrait.key}` : ""
            }`,
            field: plate.field,
            labelColumn: plate.labelColumn,
            tierLabels: input.tierLabels,
            boundaryName: input.boundaryName,
            figureMetrics: metrics,
            style: input.style,
            ...(input.portrait ? { portrait: input.portrait } : {}),
            metrics: {
              ...candidateMetrics({
                model: input.model,
                view: plate.view,
                typefaces: input.typefaces,
                styles,
                metrics,
                field: plate.field,
                style: input.style,
                details,
                caption,
                trunked,
                rows,
                portrait: input.portrait,
              }),
              centring,
              clearTurns,
            },
          };
          return { fields, ...attempt(fields) };
        };
        const fitted = candidate("fit");
        const under = fitted.made
          ? captionsMixed(fitted.fields, fitted.made.layout)
          : TOO_WIDE.has(fitted.rejected?.reason ?? "");
        const tried = under ? candidate("under") : fitted;
        // A caller that asks why candidates were rejected is told each reason (`refused`).
        if (tried.rejected) input.refused?.(tried.rejected.reason, rows, index);
        const { made } = tried;
        if (!made || (trunked && !made.layout.trunked)) continue;
        const drawn = JSON.stringify(made.layout.paths);
        if (seen.has(drawn)) continue;
        seen.add(drawn);
        // Each plate is flat: the plates need its figure, and the manifest
        // needs the step and wrapping that produced it; it says which channels
        // it was routed in (`clearTurns`), as its rank reads them.
        found.push({
          rank: [
            made.layout.measures.crossings,
            made.layout.measures.routes,
            -index,
            order,
            clearTurns ? 0 : 1,
            trunked ? 1 : 0,
            offCenter(made.figure.rects, plate.field),
          ],
          plate: {
            step: index,
            limit,
            flat,
            clearTurns,
            ...(moved ? { moved } : {}),
            ...(bounded ? { bounded } : {}),
            details,
            ...made,
          },
        });
      }
    }
  }
  // A plate offers every wrapping it can draw, ordered as figures. Wires that
  // cross, run together or carry another's label are faults a reader sees
  // before anything else, so the compositions with the fewest come first; then
  // the largest type step, because
  // the same figure set larger reads from further away; then the widest rows,
  // layered before flatter ones; then the channels that turn no wire beside
  // another card than its own, where they wire no worse; then the plain wires
  // before a trunk that wires as they do; then the centroid nearest the field's
  // centre.
  found.sort((a, b) => compare(a.rank, b.rank));
  return found.map(({ plate: one }) => one);
}

/** The order of two ranks: the first entry that differs decides. */
export const compare = (/** @type {number[]} */ a, /** @type {number[]} */ b) => {
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
};

/**
 * How far a drawn plate's ink mass sits from its field's centre, as a share of
 * the field. It ranks candidates inside one plate, where the field is fixed, so
 * a wrapping or step that piles the cards to one side loses to one that does not.
 * @param {{ x: number, y: number, width: number, height: number }[]} rects
 * @param {{ x: number, y: number, width: number, height: number }} field
 */
function offCenter(rects, field) {
  let mass = 0;
  let mx = 0;
  let my = 0;
  for (const rect of rects) {
    const width = Math.max(0, Math.min(rect.width, field.x + field.width - rect.x));
    const height = Math.max(0, Math.min(rect.height, field.y + field.height - rect.y));
    const area = width * height;
    if (area <= 0) continue;
    mass += area;
    mx += area * (Math.max(rect.x, field.x) + width / 2);
    my += area * (Math.max(rect.y, field.y) + height / 2);
  }
  if (!mass) return 0;
  const dx = (mx / mass - (field.x + field.width / 2)) / field.width;
  const dy = (my / mass - (field.y + field.height / 2)) / field.height;
  return Math.hypot(dx, dy);
}
