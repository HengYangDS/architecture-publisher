import { HOUSE } from "../house.mjs";
import { DARKNESS, darkness } from "./balance.mjs";
import { drawLines } from "./lines.mjs";
import { cardLift, drawPart } from "./part.mjs";
import { measuredOf } from "./strip.mjs";
import { POSTER, colorsOf, fixed, linesOf } from "./tokens.mjs";

/**
 * Draw one laid-out figure into SVG shapes and text runs, and report the
 * rectangle each element fills, as mass or as a stroke and with its darkness.
 * The balance gate measures those rectangles, so a card counts as filled across
 * its whole surface, as a reader sees it, and a wire is a line, not a wall.
 * Beside them it reports what it drew, for the plates' data: each part with
 * the rectangle it set, each path stroked with its relations, and each
 * relation label with its box, in the order drawn and the numbers the SVG writes.
 */

/** Ink the balance measure reads: boxes that hold text are mass without darkness of their own. */
const MASS = Object.freeze({ kind: "mass", weight: 0 });
const stroke = (color, paper) => ({
  kind: "stroke",
  weight: DARKNESS.stroke * darkness(color, paper),
});

/** The paper kept between a tier label and the first card of its tier. */
const TIER_GAP = 24;
/** A tier bracket stands this far before its label's marker and turns in this far at each end. */
const BRACKET = Object.freeze({ gap: 6, tick: 8 });
/** A tier's mark stands with its ring's centre this far from the label's left, and its text this far: as a column's. */
const HEADING = Object.freeze({ ring: 18, text: 42 });

/**
 * A tier's mark: a capital letter in reading order, A to Z and then AA, AB and on, as a drawing sheet marks its
 * zones; a plate's parts take numbers, as the sheet's items do, so the two never read as one series.
 * @param {number} index the tier's place in reading order, from 0
 * @returns {string}
 */
const tierMark = (index) =>
  (index >= 26 ? tierMark(Math.floor(index / 26) - 1) : "") +
  String.fromCharCode(65 + (index % 26));

const touches = (a, b) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/**
 * Set the tiers' lettered labels before the figure, each centred on the first
 * row of its tier, so each label names the row beside it. A label centred
 * between the rows of a wrapped tier read as one more relation label, so it
 * stands level with the first of them and a bracket before it spans them all.
 * A tier starts at its leftmost card, or at the boundary's edge when the
 * boundary encloses it. With `column`, every label shares one column one gap
 * before the leftmost start, so the numbers stand in one straight line; with
 * `edges`, the labels of tiers that start at one edge share a column before
 * that edge, so no label stands apart from its rows across paper the others
 * leave blank. When a label or its bracket in a column would touch a card, a
 * wire, a relation label or the boundary's edge, every label of that column
 * sits in the plate's tier column instead, which nothing else enters.
 * @param {any} layout the layout, its channels deepened to its field
 * @param {any} input the figure's input, with its tier column
 * @param {{ at: (x: number) => number, down: (y: number) => number,
 *   text: Function, shapes: string[], rects: any[], colors: ReturnType<typeof colorsOf> }} draw
 */
function tierLabels(layout, input, draw) {
  const { styles, typefaces } = input;
  const column = input.labelColumn;
  const { at, down, text, shapes, rects, colors: C } = draw;
  const labelWidth = column.width - 64;
  /** @type {Array<{ tier: string, label: string | null, rows: any[] }>} */
  const tiers = [];
  for (const row of layout.rows) {
    const tier = row.tier ?? row.id;
    const last = tiers.at(-1);
    if (last && last.tier === tier) last.rows.push(row);
    else tiers.push({ tier, label: row.label, rows: [row] });
  }
  const pad = (rect) => ({
    x: rect.x - 4,
    y: rect.y - 4,
    width: rect.width + 8,
    height: rect.height + 8,
  });
  const obstacles = [
    ...[...layout.cards.values()].map((card) =>
      pad({ x: at(card.x), y: down(card.y), width: card.width, height: card.height }),
    ),
    ...layout.paths.flatMap(({ points }) =>
      points.slice(1).map((point, index) => {
        const [x1, y1] = [at(points[index][0]), down(points[index][1])];
        const [x2, y2] = [at(point[0]), down(point[1])];
        return pad({
          x: Math.min(x1, x2),
          y: Math.min(y1, y2),
          width: Math.abs(x2 - x1),
          height: Math.abs(y2 - y1),
        });
      }),
    ),
    ...layout.labels.map((label) =>
      pad({ x: at(label.x), y: down(label.y), width: label.width, height: label.height }),
    ),
  ];
  if (layout.boundary) {
    const { x, y, width, height } = layout.boundary;
    obstacles.push(
      pad({ x: at(x), y: down(y), width, height: 0 }),
      pad({ x: at(x), y: down(y + height), width, height: 0 }),
      pad({ x: at(x), y: down(y), width: 0, height }),
      pad({ x: at(x + width), y: down(y), width: 0, height }),
    );
  }
  const frame = layout.boundary;
  const placed = tiers
    .filter(({ label }) => label)
    .map(({ label, rows }) => {
      const members = rows.flatMap((row) => row.members.map((id) => layout.cards.get(id)));
      const last = rows[rows.length - 1];
      const enclosed =
        frame && rows[0].top < frame.y + frame.height && last.top + last.height > frame.y;
      const first = Math.min(...members.map(({ x }) => at(x)), enclosed ? at(frame.x) : Infinity);
      const lines = typefaces.wrap(label, labelWidth, styles.tier);
      const width = 42 + Math.max(...lines.map((line) => typefaces.measure(line, styles.tier)));
      const height = lines.length * styles.tier.line;
      const top = down((2 * rows[0].top + rows[0].height - height) / 2);
      const span = rows.length > 1 ? [down(rows[0].top), down(last.top + last.height)] : null;
      return { first, lines, width, height, top, span };
    });
  if (!placed.length) return;
  const box = (x, { width, height, top }) => ({ x: x + 4, y: top - 4, width, height: height + 8 });
  const bracket = (x, { span }) =>
    span && { x: x - BRACKET.gap, y: span[0], width: BRACKET.tick, height: span[1] - span[0] };
  /** @type {Map<number, typeof placed>} */
  const columns = new Map();
  for (const label of placed) {
    const edge = input.tierLabels === "edges" ? label.first : 0;
    columns.set(edge, [...(columns.get(edge) ?? []), label]);
  }
  /** @type {Map<any, number>} */
  const xs = new Map();
  for (const labels of columns.values()) {
    const beside = Math.max(
      column.x,
      Math.min(...labels.map(({ first, width }) => first - TIER_GAP - width)),
    );
    const clear = labels.every((label) => {
      const marks = [box(beside, label)];
      const spanned = bracket(beside, label);
      if (spanned) marks.push(spanned);
      return !marks.some((mark) => obstacles.some((other) => touches(mark, other)));
    });
    for (const label of labels) xs.set(label, clear ? beside : column.x);
  }
  placed.forEach((label, index) => {
    const { lines, top } = label;
    const x = /** @type {number} */ (xs.get(label));
    shapes.push(
      `<circle cx="${fixed(x + 18)}" cy="${fixed(top + styles.tier.line / 2)}" r="14" fill="none" stroke="${C.muted}" stroke-width="${HOUSE.strokes.tier}"/>`,
    );
    const letter = tierMark(index);
    text(
      "figure",
      letter,
      x + 18 - typefaces.measure(letter, styles.note) / 2,
      top + (styles.tier.line - styles.note.line) / 2,
      styles.note,
      C.muted,
    );
    let y = top;
    for (const line of lines) y = text("figure", line, x + 42, y, styles.tier, C.muted);
    rects.push({ ...box(x, label), ...MASS, tier: true });
    const mark = bracket(x, label);
    if (!mark) return;
    const [from, to] = [mark.x + mark.width, mark.x];
    shapes.push(
      `<path d="M${fixed(from)},${fixed(mark.y)} H${fixed(to)} V${fixed(mark.y + mark.height)} H${fixed(from)}" fill="none" stroke="${C.muted}" stroke-width="${HOUSE.strokes.tier}"/>`,
    );
    rects.push({ ...mark, ...stroke(C.muted, C.paper), tier: true });
  });
}

/**
 * Set the tiers' lettered labels of a narrow figure as headings, each in the band its layout keeps above the first row
 * of its tier (`heading`, grid.mjs), so every row keeps the whole measure: the tier's mark in its ring and its label
 * on one line, from the text edge of the row's first card, or further right by steps of the baseline grid where a
 * wire passes down through the band there, so no wire runs through a heading; where none is clear, from the text edge.
 * @param {any} layout the layout, its channels deepened to its field
 * @param {any} input the figure's input
 * @param {{ at: (x: number) => number, down: (y: number) => number,
 *   text: Function, shapes: string[], rects: any[], colors: ReturnType<typeof colorsOf> }} draw
 */
function tierHeadings(layout, input, draw) {
  const { styles, typefaces, metrics } = input;
  const { at, down, text, shapes, rects, colors: C } = draw;
  const verticals = layout.paths.flatMap(({ points }) =>
    points.slice(1).flatMap((point, index) => {
      const prior = points[index];
      return Math.abs(point[0] - prior[0]) < 0.5
        ? [{ x: point[0], low: Math.min(point[1], prior[1]), high: Math.max(point[1], prior[1]) }]
        : [];
    }),
  );
  const tiers = layout.rows.filter((row) => row.label && row.heading);
  tiers.forEach((row, index) => {
    const cards = row.members.map((id) => layout.cards.get(id));
    const start = Math.min(...cards.map(({ x }) => x)) + metrics.card.pad;
    const end = Math.max(...cards.map(({ x, width }) => x + width));
    const width = HEADING.text + typefaces.measure(row.label, styles.tier);
    const top = row.top - row.heading + (row.heading - styles.tier.line) / 2;
    const crossed = (x) =>
      verticals.some(
        (wire) =>
          wire.low < row.top &&
          wire.high > top &&
          wire.x > x - metrics.spacing.clear &&
          wire.x < x + width + metrics.spacing.clear,
      );
    let x = start;
    while (crossed(x) && x + width + POSTER.grid.baseline <= end) x += POSTER.grid.baseline;
    if (crossed(x)) x = start;
    const [left, y] = [at(x), down(top)];
    shapes.push(
      `<circle cx="${fixed(left + HEADING.ring)}" cy="${fixed(y + styles.tier.line / 2)}" r="14" fill="none" stroke="${C.muted}" stroke-width="${HOUSE.strokes.tier}"/>`,
    );
    const letter = tierMark(index);
    text(
      "figure",
      letter,
      left + HEADING.ring - typefaces.measure(letter, styles.note) / 2,
      y + (styles.tier.line - styles.note.line) / 2,
      styles.note,
      C.muted,
    );
    text("figure", row.label, left + HEADING.text, y, styles.tier, C.muted);
    rects.push({ x: left, y, width, height: styles.tier.line, ...MASS, tier: true });
  });
}

/**
 * @param {any} layout the layout's geometry, in its own coordinates
 * @param {{ model: any, view: any, styles: any, metrics: any, icons: any,
 *   typefaces: any, field: { x: number, y: number, width: number, height: number },
 *   labelColumn?: { x: number, y: number, width: number, height: number } | null,
 *   tierLabels?: "column" | "edges",
 *   offset?: number,
 *   style: import("./strip.mjs").Style,
 *   cardText: (component: any, width: number) => any,
 *   cardRow?: (cards: Array<{ component: any, width: number }>) => any, headings?: boolean }} input
 *   `offset` moves the figure across its field; its tier labels follow their rows. `headings` sets a narrow
 *   figure's tier labels as headings above their rows (`tierHeadings`).
 *   `style` holds the tokens the figure is drawn in and the plates' measured facts.
 */
export function drawFigure(layout, input) {
  const { model, view, styles, metrics, icons, typefaces, field } = input;
  const C = colorsOf(input.style.tokens);
  const lines = linesOf(input.style.lines);
  const shapes = [];
  const runs = [];
  /** @type {Array<{ x: number, y: number, width: number, height: number, tier?: boolean }>} */
  const rects = [];
  const shifts = {
    x: field.x + (input.offset ?? 0),
    y: field.y + (field.height - layout.height) / 2,
  };
  const at = (x) => x + shifts.x;
  const down = (y) => y + shifts.y;
  const text = (layer, value, x, top, style, color, component = null, set = null) => {
    // Runs carry the top of the line box, so the renderer and the balance
    // measure place the same line from the same number. A card's title names
    // its component, so the plates can link it to the files it cites; a line
    // of details names the measure it is spread to, or the width it is set in.
    runs.push({
      layer,
      value,
      x,
      top,
      style,
      color,
      ...(component ? { component } : {}),
      ...(set ?? {}),
    });
    return top + style.line;
  };
  // A line or the boundary is broken where a label or the boundary's name stands on it: the lines are drawn in a
  // group clipped by a path that holds the whole figure and, as holes, each such box. No patch of the ground covers
  // anything, so the figure stands on any ground. The holes are known before anything is drawn.
  /** @type {Array<{ x: number, y: number, width: number, height: number, radius: number }>} */
  const gaps = layout.labels.map((label) => ({
    x: at(label.x),
    y: down(label.y),
    width: label.width,
    height: label.height,
    radius: 6,
  }));

  // A tier is named by its lettered label alone. A rule under each row read as
  // one more wire, and a full-width tint would cover the field and make every
  // page measure as full, hiding exactly the blank bands this page forbids.
  if (layout.labelled && input.labelColumn)
    tierLabels(layout, input, { at, down, text, shapes, rects, colors: C });
  else if (layout.labelled && input.headings)
    tierHeadings(layout, input, { at, down, text, shapes, rects, colors: C });
  /** Where the lines' group opens: it is opened once every hole is known and closed after the last arrowhead. */
  const broken = shapes.length;

  // The boundary's bands are taken from the cards as drawn: a composer may set a card taller than the layout
  // measured, and the edge follows the frames a reader sees. The region is every inside card's frame with one padding
  // clear of it; a card outside stands beyond it, and the first tier may open a notch (see below).
  const boundaryIn = layout.boundary;
  const boundary = boundaryIn
    ? (() => {
        const outside = new Set(boundaryIn.outside ?? []);
        const pad = metrics.spacing.boundaryPad;
        /** A row's frame around its inside cards, one padding clear of them. */
        const frameOf = (cards) => ({
          left: Math.min(...cards.map((card) => card.x)) - pad,
          right: Math.max(...cards.map((card) => card.x + card.width)) + pad,
          cardTop: Math.min(...cards.map((card) => card.y)),
          cardBottom: Math.max(...cards.map((card) => card.y + card.height)),
          cards,
        });
        const insideOf = (row) =>
          row.members
            .filter((id) => !outside.has(id))
            .map((id) => layout.cards.get(id))
            .filter(Boolean);
        // The region covers every inside card as drawn, whatever the rows report: a trunked or wrapped figure may
        // draw a card on a row the layout does not list, and a frame taken from the rows cut those cards in two.
        const all = [...layout.cards.entries()]
          .filter(([id]) => !outside.has(id))
          .map(([, card]) => card);
        if (!all.length) return boundaryIn;
        const region = frameOf(all);
        let rows = (layout.rows ?? [])
          .map((row) => {
            const inside = insideOf(row);
            return inside.length ? frameOf(inside) : null;
          })
          .filter(Boolean);
        // A composer that reports no rows (a spine's free layout) has no tier to open a notch: the frame is the region.
        if (!rows.length) rows = [region];
        // The region is every inside card's frame with one padding: a contour that stepped at every row bit into the
        // middle of a figure and read as stacked frames, and a foot tier narrower than the region hung below it as a
        // second box, so only the first tier may open a notch (the holder, 2026-12-08).
        // The edge steps with the tiers on its right, one step per tier that ends further out than the one above, and
        // holds one straight line down the left, where the boundary's name stands. A plain rectangle said nothing
        // about the figure it encloses (the holder, 2026-12-08: 虚线框仍是规矩的矩形); a step on the left would cut
        // away the corner the name stands in, and a step at the foot read as a second box appended below.
        const tiers = [];
        for (const row of rows) {
          const right = row.right;
          const last = tiers.at(-1);
          if (last && Math.abs(last.right - right) < 0.5) {
            last.cardBottom = row.cardBottom;
            last.cards = [...last.cards, ...row.cards];
          } else {
            tiers.push({
              left: region.left,
              right,
              cardTop: row.cardTop,
              cardBottom: row.cardBottom,
              cards: [...row.cards],
            });
          }
        }
        // The foot closes square on the region's own edge, whatever the last tier's width.
        if (tiers.length) tiers.at(-1).right = region.right;
        const bands = tiers.map((row, index) => ({
          ...row,
          top:
            index === 0
              ? Math.max(
                  0,
                  Math.min(boundaryIn.y, row.cardTop - pad - metrics.spacing.boundaryHead),
                )
              : (tiers[index - 1].cardBottom + row.cardTop) / 2,
          bottom:
            index === tiers.length - 1
              ? row.cardBottom + metrics.spacing.boundaryBottom
              : (row.cardBottom + tiers[index + 1].cardTop) / 2,
        }));
        const x = Math.min(...bands.map((band) => band.left));
        const y = Math.min(...bands.map((band) => band.top));
        return {
          ...boundaryIn,
          bands,
          x,
          y,
          width: Math.max(...bands.map((band) => band.right)) - x,
          height: Math.max(...bands.map((band) => band.bottom)) - y,
        };
      })()
    : null;
  /** @type {{ x: number, y: number, width: number, height: number } | null} */
  let frame = null;
  /** @type {{ x: number, y: number, width: number, height: number } | null} */
  let stroked = null;
  /** What a relation's count may not touch: the boundary's edges and name, the parts and the relations' labels. */
  const marks = [];
  if (boundary) {
    // The frame is not ink a reader sees as filled, so the balance measure does
    // not count it; text set beside the figure still keeps clear of it.
    frame = {
      x: at(boundary.x),
      y: down(boundary.y) - 14,
      width: boundary.width,
      height: boundary.height + 14,
    };
    const tabWidth = typefaces.measure(boundary.name, styles.boundary) + 24;
    const crossings = layout.paths.flatMap(({ points }) =>
      points.slice(1).flatMap((point, i) => {
        const prior = points[i];
        const spans =
          Math.min(point[1], prior[1]) <= boundary.y && Math.max(point[1], prior[1]) >= boundary.y;
        if (Math.abs(point[0] - prior[0]) < 0.5) return spans ? [point[0]] : [];
        // A line at a slant crosses the edge where it reaches the edge's height.
        return spans && Math.abs(point[1] - prior[1]) >= 0.5
          ? [prior[0] + ((point[0] - prior[0]) * (boundary.y - prior[1])) / (point[1] - prior[1])]
          : [];
      }),
    );
    const edge = lines.boundary();
    // The edge's stroke is centred on the frame's outline, so what the plate must hold of the frame reaches out to
    // the stroke's outer edge.
    const half = edge.stroke / 2;
    stroked = {
      x: frame.x - half,
      y: frame.y - half,
      width: frame.width + 2 * half,
      height: frame.height + 2 * half,
    };
    // The name starts on the text edge of a card at the boundary's left edge, so it and the names of the cards
    // under it share one left edge at every type step; its tab reaches 12 px before it.
    // The name stands on the boundary's left edge, over the cards there, whichever tier that edge belongs to: a
    // notch tier indented from it must not carry the name away from the cards it belongs with.
    let tabX = at(boundary.x + metrics.spacing.boundaryPad + metrics.card.pad - 12);
    while (crossings.some((x) => at(x) > tabX - 12 && at(x) < tabX + tabWidth + 12)) tabX += 12;
    // The boundary is the region around the parts inside: a card outside stands beyond it, and no rule runs on a
    // card's own border (the holder, 2026-12-08). Its dash and stroke are the line table's own (`lines.boundary()`);
    // a region that opens a notch is drawn as a path, one that steps nowhere as a rounded rect.
    const outline = (bounds) => {
      const bands = bounds.bands ?? [bounds];
      const points = [
        [bands[0].left, bands[0].top],
        [bands[0].right, bands[0].top],
      ];
      bands.forEach((band, index) => {
        points.push([band.right, band.bottom]);
        if (index < bands.length - 1) points.push([bands[index + 1].right, band.bottom]);
      });
      const last = bands.at(-1);
      points.push([last.left, last.bottom]);
      for (let index = bands.length - 1; index > 0; index -= 1) {
        points.push([bands[index].left, bands[index - 1].bottom]);
        points.push([bands[index - 1].left, bands[index - 1].bottom]);
      }
      return (
        points
          .map(([x, y], index) => `${index ? "L" : "M"}${fixed(at(x))},${fixed(down(y))}`)
          .join(" ") + " Z"
      );
    };
    if (boundary.bands.length === 1) {
      // A region that steps nowhere is drawn rounded, as the page's own frame always has been.
      const band = boundary.bands[0];
      shapes.push(
        `<rect x="${fixed(at(band.left))}" y="${fixed(down(band.top))}" width="${fixed(band.right - band.left)}" ` +
          `height="${fixed(band.bottom - band.top)}" rx="18" fill="none" stroke="${C.boundary}" ` +
          `stroke-width="${edge.stroke}" stroke-dasharray="${edge.dash}"/>`,
      );
    } else {
      shapes.push(
        `<path d="${outline(boundary)}" fill="none" stroke="${C.boundary}" stroke-width="${edge.stroke}" ` +
          `stroke-dasharray="${edge.dash}" stroke-linejoin="round"/>`,
      );
    }
    gaps.push({ x: tabX, y: down(boundary.y) - 14, width: tabWidth, height: 28, radius: 7 });
    text("figure", boundary.name, tabX + 12, down(boundary.y) - 13, styles.boundary, C.ink);
    rects.push({ x: tabX, y: down(boundary.y) - 14, width: tabWidth, height: 28, ...MASS });
    const [left, top] = [at(boundary.x), down(boundary.y)];
    marks.push(
      { x: tabX, y: top - 14, width: tabWidth, height: 28 },
      { x: left, y: top, width: boundary.width, height: 0 },
      { x: left, y: top + boundary.height, width: boundary.width, height: 0 },
      { x: left, y: top, width: 0, height: boundary.height },
      { x: left + boundary.width, y: top, width: 0, height: boundary.height },
    );
  }

  const components = new Map(view.components.map((component) => [component.id, component]));
  // A count keeps clear of every part's card and of every relation's label.
  for (const box of layout.cards.values())
    marks.push({ x: at(box.x), y: down(box.y), width: box.width, height: box.height });
  for (const label of layout.labels)
    marks.push({ x: at(label.x), y: down(label.y), width: label.width, height: label.height });
  const { rows, touching, paths } = drawLines(layout, {
    view,
    facts: measuredOf(input.style),
    styles,
    metrics,
    typefaces,
    colors: C,
    lines,
    at,
    down,
    text,
    shapes,
    rects,
    marks,
  });
  if (boundary) rows.add("boundary");
  // Everything drawn since `broken` is a line: the boundary's edge, the wires and their heads.
  shapes.splice(broken, 0, `${gapsOf(gaps)}<g clip-path="url(#figure-gaps)">`);
  shapes.push("</g>");
  // A planned or a retired part is drawn in its status's pattern, as a relation is.
  for (const { status } of view.components)
    if (status && status !== "implemented") rows.add(status);
  shapes.push(cardLift(C));
  // The cards of one row share their top; each row's regions stand at one top across it.
  /** @type {Map<number, Array<{ component: any, width: number }>>} */
  const rowsByTop = new Map();
  const rowKey = (/** @type {any} */ card) => Math.round(card.y * 100);
  for (const [id, card] of layout.cards) {
    const key = rowKey(card);
    rowsByTop.set(key, [
      ...(rowsByTop.get(key) ?? []),
      { component: components.get(id), width: card.width },
    ]);
  }
  const regionsOf = new Map(
    [...rowsByTop].map(([key, cards]) => [key, input.cardRow ? input.cardRow(cards) : undefined]),
  );
  /** @type {Array<{ id: string, group?: boolean, box: { x: number, y: number, width: number, height: number } }>} */
  const parts = [];
  for (const [id, card] of layout.cards) {
    const component = /** @type {any} */ (components.get(id));
    const box = drawPart(
      {
        x: at(card.x),
        y: down(card.y),
        width: card.width,
        height: card.height,
        model,
        component,
        text: input.cardText(component, card.width),
        styles,
        card: metrics.card,
        icons,
        colors: C,
        lines,
        row: regionsOf.get(rowKey(card)),
      },
      { text, shapes, rects, typefaces },
    );
    parts.push({ id: component.id, ...(component.group ? { group: true } : {}), box });
  }
  const labels = drawLabels(layout, { at, down, text, rects, colors: C }, input);
  return {
    shapes,
    runs,
    rects,
    frame,
    stroked,
    lines: [...rows],
    touching,
    report: { parts, paths, labels },
  };
}

/**
 * The clip path of the figure's lines: everything, less each box a label or the boundary's name stands in. The
 * boxes are holes by the even-odd rule, each a rounded rectangle.
 * @param {Array<{ x: number, y: number, width: number, height: number, radius: number }>} gaps
 */
function gapsOf(gaps) {
  const hole = ({ x, y, width, height, radius: r }) =>
    `M${fixed(x + r)} ${fixed(y)}h${fixed(width - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${fixed(height - 2 * r)}` +
    `a${r} ${r} 0 0 1 -${r} ${r}h-${fixed(width - 2 * r)}a${r} ${r} 0 0 1 -${r} -${r}v-${fixed(height - 2 * r)}` +
    `a${r} ${r} 0 0 1 ${r} -${r}Z`;
  return (
    `<defs><clipPath id="figure-gaps"><path clip-rule="evenodd" d="M-100000 -100000H100000V100000H-100000Z` +
    `${gaps.map(hole).join("")}"/></clipPath></defs>`
  );
}

/**
 * Set the relations' labels and hand back each label's relations with its
 * box: the figure's lines are clipped out of that box, so the label reads as
 * a gap in the line it lies over.
 * @param {any} layout
 * @param {{ at: (x: number) => number, down: (y: number) => number,
 *   text: Function, rects: any[], colors: ReturnType<typeof colorsOf> }} draw
 * @param {{ styles: any, metrics: any, typefaces: any }} input
 */
function drawLabels(layout, draw, input) {
  const { at, down, text, rects, colors: C } = draw;
  const { styles, metrics, typefaces } = input;
  /** @type {Array<{ relations: string[], box: { x: number, y: number, width: number, height: number } }>} */
  const set = [];
  for (const label of layout.labels) {
    const x = at(label.x);
    const y = down(label.y);
    set.push({
      relations: label.relations.map(({ id }) => id),
      box: { x: fixed(x), y: fixed(y), width: fixed(label.width), height: fixed(label.height) },
    });
    rects.push({ x, y, width: label.width, height: label.height, ...MASS });
    let top = y + metrics.wire.labelPadY;
    for (const line of label.lines) {
      const style = line.role === "label" ? styles.edge : styles.edgeDetail;
      top = text(
        "labels",
        line.text,
        x + (label.width - typefaces.measure(line.text, style)) / 2,
        top,
        style,
        line.role === "label" ? C.ink : C.muted,
      );
    }
  }
  return set;
}
