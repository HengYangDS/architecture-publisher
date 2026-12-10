import { HOUSE } from "../house.mjs";
import { DARKNESS, darkness } from "./balance.mjs";
import { POSTER, fixed } from "./tokens.mjs";

/** The colours a figure draws in, as `colorsOf` names them. */
/** @typedef {ReturnType<typeof import("./tokens.mjs").colorsOf>} Colors */

/**
 * A figure's tiers, marked: the lettered labels before a wide figure's rows and the headings above a narrow figure's,
 * and the ink a label is measured as. They are drawn into the figure the caller passes (`draw`), so this module reads
 * no layout of its own and holds no page: `figure.mjs` composes the figure and sets these marks on it.
 */

/** Ink the balance measure reads: boxes that hold text are mass without darkness of their own. */
export const MASS = Object.freeze({ kind: "mass", weight: 0 });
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
 *   text: Function, shapes: string[], rects: any[], colors: Colors }} draw
 */
export function tierLabels(layout, input, draw) {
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
      pad({
        x: at(card.x),
        y: down(card.y),
        width: card.width,
        height: card.height,
      }),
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
      pad({
        x: at(label.x),
        y: down(label.y),
        width: label.width,
        height: label.height,
      }),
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
  const box = (x, { width, height, top }) => ({
    x: x + 4,
    y: top - 4,
    width,
    height: height + 8,
  });
  const bracket = (x, { span }) =>
    span && {
      x: x - BRACKET.gap,
      y: span[0],
      width: BRACKET.tick,
      height: span[1] - span[0],
    };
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
 *   text: Function, shapes: string[], rects: any[], colors: Colors }} draw
 */
export function tierHeadings(layout, input, draw) {
  const { styles, typefaces, metrics } = input;
  const { at, down, text, shapes, rects, colors: C } = draw;
  const verticals = layout.paths.flatMap(({ points }) =>
    points.slice(1).flatMap((point, index) => {
      const prior = points[index];
      return Math.abs(point[0] - prior[0]) < 0.5
        ? [
            {
              x: point[0],
              low: Math.min(point[1], prior[1]),
              high: Math.max(point[1], prior[1]),
            },
          ]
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
    rects.push({
      x: left,
      y,
      width,
      height: styles.tier.line,
      ...MASS,
      tier: true,
    });
  });
}
