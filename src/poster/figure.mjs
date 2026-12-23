import { boundaryOf } from "./boundary.mjs";
import { drawLines } from "./lines.mjs";
import { cardLift, drawPart } from "./part.mjs";
import { factsFor } from "./strip.mjs";
import { colorsOf, fixed, linesOf, ringWidestOf } from "./tokens.mjs";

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

/**
 * @param {any} layout the layout's geometry, in its own coordinates
 * @param {{ model: any, view: any, styles: any, metrics: any, icons: any,
 *   typefaces: any, field: { x: number, y: number, width: number, height: number },
 *   style: import("./strip.mjs").Style,
 *   cardText: (component: any, width: number) => any,
 *   cardRow?: (cards: Array<{ component: any, width: number }>) => any }} input
 *   `style` holds the tokens the figure is drawn in and the plates' measured facts.
 */
export function drawFigure(layout, input) {
  const { model, view, styles, metrics, icons, typefaces, field } = input;
  const C = colorsOf(input.style.tokens);
  const lines = linesOf(input.style.lines);
  const shapes = [];
  const runs = [];
  /** @type {Array<{ x: number, y: number, width: number, height: number }>} */
  const rects = [];
  const shifts = {
    x: field.x,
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

  /** Where the lines' group opens: it is opened once every hole is known and closed after the last arrowhead. */
  const broken = shapes.length;

  const boundary = boundaryOf(layout, metrics.spacing, lines.boundary().stroke / 2);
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
    const named = boundary.name;
    const tabWidth = typefaces.measure(named, styles.boundary) + 24;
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
    // Where a wire inside runs round the cards and the region's edge moves out to hold it, the name stays over the cards.
    const overCards = at(boundary.cardsLeft + metrics.spacing.boundaryPad + metrics.card.pad - 12);
    let tabX = overCards;
    while (crossings.some((x) => at(x) > tabX - 12 && at(x) < tabX + tabWidth + 12)) tabX += 12;
    // Where no stretch of the edge is clear of the wires that cross it, the name keeps its place over the cards.
    if (tabX + tabWidth > at((boundary.bands?.[0] ?? frame).right ?? boundary.x + boundary.width))
      tabX = overCards;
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
          `height="${fixed(band.bottom - band.top)}" rx="${C.look?.radius ?? 18}" fill="none" stroke="${C.boundary}" ` +
          `stroke-width="${edge.stroke}" stroke-dasharray="${edge.dash}"/>`,
      );
    } else {
      shapes.push(
        `<path d="${outline(boundary)}" fill="none" stroke="${C.boundary}" stroke-width="${edge.stroke}" ` +
          `stroke-dasharray="${edge.dash}" stroke-linejoin="${C.look?.wireJoin ?? (C.look?.radius === 0 ? "miter" : "round")}"/>`,
      );
    }
    gaps.push({
      x: tabX,
      y: down(boundary.y) - 14,
      width: tabWidth,
      height: 28,
      radius: 7,
    });
    text("figure", named, tabX + 12, down(boundary.y) - 13, styles.boundary, C.ink);
    rects.push({
      x: tabX,
      y: down(boundary.y) - 14,
      width: tabWidth,
      height: 28,
      ...MASS,
    });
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
    marks.push({
      x: at(box.x),
      y: down(box.y),
      width: box.width,
      height: box.height,
    });
  for (const label of layout.labels)
    marks.push({
      x: at(label.x),
      y: down(label.y),
      width: label.width,
      height: label.height,
    });
  const { rows, touching, paths } = drawLines(layout, {
    view,
    facts: factsFor(input.style, "emphasis"),
    counts: factsFor(input.style, "citations"),
    omits: input.style.omits ?? null,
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
    ring: ringWidestOf(input.style),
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
    // The report keeps the card's box alone, not the regions `drawPart` hands back for the reading page.
    parts.push({
      id: component.id,
      ...(component.group ? { group: true } : {}),
      box: { x: box.x, y: box.y, width: box.width, height: box.height },
    });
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
    encloses: Boolean(boundary?.encloses),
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
  /** @type {Array<{ relations: string[], implied?: true, box: { x: number, y: number, width: number, height: number } }>} */
  const set = [];
  for (const label of layout.labels) {
    // A sheet's relation is its ring alone (tokens.mjs, ringOf): the line is cleared under its box, the page rings
    // the mark there, and no words are set.
    const x = at(label.x);
    const width = label.width;
    const y = down(label.y);
    set.push({
      relations: label.relations.map(({ id }) => id),
      // A relation other relations already lead to, whose mark a sheet sets in parentheses.
      ...(label.relations.every(({ implied }) => implied === true) ? { implied: true } : {}),
      box: {
        x: fixed(x),
        y: fixed(y),
        width: fixed(width),
        height: fixed(label.height),
      },
    });
    rects.push({ x, y, width, height: label.height, ...MASS });
    if (label.ring) continue;
    let top = y + metrics.wire.labelPadY;
    for (const line of label.lines) {
      const style = line.role === "label" ? styles.edge : styles.edgeDetail;
      top = text(
        "labels",
        line.text,
        x + (width - typefaces.measure(line.text, style)) / 2,
        top,
        style,
        line.role === "label" ? C.ink : C.muted,
      );
    }
  }
  return set;
}
