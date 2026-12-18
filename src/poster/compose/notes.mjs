import { HOUSE, HOUSE_BODY } from "../../house.mjs";
import { detailsText, wordsOf, writtenUnspaced } from "../../locale.mjs";
import { compare } from "../plate.mjs";
import { wiresWithin } from "./rank.mjs";
import { spreadOf } from "../spread.mjs";
import { POSTER } from "../tokens.mjs";

/**
 * A plate's part notes (docs/research/part-notes.md): each part of the view that states details has a note on the
 * plate, its name and its details run on, in one column at the body's right with the view's summary above it, and a numbered
 * disc on its card's corner that the note repeats. The figure keeps the body's width less that column, as the holder's
 * paradigm of 2026-12-05 sets the two (r-05: the figure left, the words at the upper right). The column is the
 * share of the body the house leaves it, one quarter; where it holds the summary and the notes at the body's height
 * beside a figure that keeps the plate's type step and its wiring, the notes are taken, and where the descriptions
 * need more, the figure gives up type — any step its engine offers — and at most one crossing or route defect (the
 * holder, 2026-12-06: the second of the three ways); where even that does not hold them, the record says why each
 * try failed. The record also says what the figure gave up where it gave anything. No note states a source path: a
 * page of the plates state none (the holder, 2026-12-05). A plate drawn as a matrix, a radial figure or a spine
 * keeps its figure without notes.
 */

/**
 * The body's split as the house declares it: the figure's share of the body's width, the gutter between figure and
 * reading, and the reading's column, which takes what the two leave. One ratio on every plate, page after page
 * (the holder, 2026-12-08: 把横向的比例和位置固定好; 75:25 on 2026-12-18).
 */
const { gutter: splitGutter, figure: figureShare } = HOUSE.plates.grid;
/** The width in points of the figure's box and of the reading's column, the gutter standing between them. */
const FIGURE = HOUSE_BODY.width * figureShare;
const COLUMN = HOUSE_BODY.width - FIGURE - splitGutter;

/**
 * Where a plate's notes stand: one column at the body's right, the figure keeping its share of the body's width
 * (the holder's paradigm of 2026-12-05: the figure left, the words at the upper right). A column that cannot hold a
 * view's notes at any size the house allows takes none, and the record says so.
 * @type {ReadonlyArray<{ place: "beside", columns: number }>}
 */
const PLACES = Object.freeze([Object.freeze({ place: "beside", columns: 1 })]);

/**
 * What a note holds, fullest first: every detail its part states, run on; then the part's first detail alone, whole.
 * A part that states no detail has no note and no number.
 */
const SHOWN = Object.freeze(["details", "lead"]);

/**
 * The notes' type in points: the summary as the plate's reading sets it, each note's name in the text size's
 * semibold, its details at the text size.
 */
/**
 * The sizes a note may take, from the house's text size down to the least the house states for it, a step at a time:
 * a column that cannot hold a long description at the text size sets it a step smaller rather than giving the
 * description up (the holder, 2026-12-08: 字体允许一定的弹性空间). Both ends and the step are the house's, so a page
 * of another size changes them in one place.
 */
const NOTE_SIZES = Object.freeze(
  (() => {
    const { least, step } = HOUSE.plates.notes;
    const sizes = [];
    for (let size = HOUSE.sizes.text; size >= least - 1e-9; size -= step)
      sizes.push(Math.round(size * 100) / 100);
    return sizes;
  })(),
);

/**
 * The notes' type at one size: the text size's own styles, or the same styles at a smaller size, with the leading
 * kept.
 * @param {number} size
 */
function notesType(size) {
  const share = size / HOUSE.sizes.text;
  const leading = HOUSE.text.leading * share;
  return Object.freeze({
    size,
    summary: Object.freeze({
      size: HOUSE.summary.size,
      weight: 400,
      line: HOUSE.summary.pitch,
      face: "serif",
    }),
    head: Object.freeze({ size, weight: 700, line: size + leading }),
    body: Object.freeze({ size, weight: 400, line: size + leading }),
  });
}

/**
 * The notes' spacing in points, each baseline from the body's top: a column's first, a summary's pitch below it as
 * the reading's; a note's lowest at the body's foot less a descent, where the figure ends too; from a summary's last
 * baseline to the first note's; the space added between two notes; the indent a note's text stands at, its disc in
 * it; and a line's ascent over its baseline.
 */
const SPACE = Object.freeze({
  first: HOUSE.summary.pitch,
  beside: HOUSE_BODY.height - 4,
  afterSummary: HOUSE.summary.pitch + 8,
  between: 4,
  indent: 24,
  ascent: 12,
  // The room a note's name leaves for the files its part claims, set at the name's right end.
  countGap: 12,
});

/**
 * A number's disc, one size on every card and before every note of a plate: its radius and the size of its number,
 * in the figure's px, and the paper it keeps from any other mark on a card's corner.
 */
export const DISC = Object.freeze({ radius: 12, size: POSTER.floor, clear: 3 });

/**
 * How much wiring the notes may cost the figure: one crossing or route defect more than the plate's own, and one more
 * in the two together (`wiresWithin`).
 */
const WIRING_SLACK = 1;

/**
 * The parts of a view that have a note, in the view's order: each that states a detail.
 * @param {import("../../plan/views.mjs").View} view
 */
export const notedParts = (view) =>
  view.components.filter((component) => component.details.length);

/**
 * Whether a view's notes were tried and given up, which a shorter strip can mend: a note whose lines overflow the
 * reading column, or a figure that leaves no room for them, may fit once the strips take less of the body. A view
 * whose parts carry no notes, and one whose notes stand, is not refused. Neither is a plate drawn in another
 * composition: `composePlates` records `kind` for a matrix, a radial figure or a spine, where notes were never
 * attempted, so that reason is not a refusal a shorter strip could mend; nor is a sheet, which `composePlates` records
 * as `sheet`: it sets no notes beside its figure, and its parts' details stand on their cards.
 * @param {{ why?: string } | undefined} record
 */
const NOT_REFUSED = Object.freeze(["none", "kind", "sheet"]);
export const notesRefused = (record) =>
  record !== undefined &&
  record.why !== undefined &&
  !NOT_REFUSED.includes(record.why);

/**
 * The lines of one note in a column `width` points wide, each its runs: the name in ink, the details in the soft ink.
 * The details run on as one paragraph, the language's semicolon between two, spread as a card's details are
 * (spread.mjs): in a language written without spaces between words, every line but the last names the measure it is
 * spread to. Null where a line or a word is wider than the column
 * within its indent, since text is never shrunk.
 * @param {any} typefaces
 * @param {any} model
 * @param {any} component
 * @param {number} width
 * @param {string} shown
 */
/**
 * @param {any} typefaces
 * @param {any} model
 * @param {any} component
 * @param {number} width
 * @param {string} shown
 * @param {any} type
 * @param {{ files?: number, noFile?: string } | null} [fileCount] when set, the name line reserves room for the count
 */
function noteLines(
  typefaces,
  model,
  component,
  width,
  shown,
  type,
  fileCount = null,
) {
  const words = wordsOf(model.locale);
  // The column is the reading's width; a note's text keeps the house's measure within it, so a wide column does not
  // run a note's words the whole of it (the holder, 2026-12-05: 右面组件文字占的宽度过宽).
  // When a file count stands at the name line's right end, the name reserves room for it.
  const countWidth =
    fileCount !== null
      ? typefaces.measure(
          fileCount.files === 0
            ? (fileCount.noFile ?? "")
            : String(fileCount.files),
          type.head,
        ) + SPACE.countGap
      : 0;
  const inner =
    Math.min(width, HOUSE.plates.measure * type.body.size + SPACE.indent) -
    SPACE.indent -
    1;
  const line = (
    /** @type {string} */ text,
    /** @type {any} */ style,
    /** @type {string} */ fill,
    /** @type {{ measure?: number } | null} */ spread = null,
  ) => ({
    runs: [
      {
        text,
        size: style.size,
        weight: style.weight,
        fill,
        ...(spread?.measure ? { measure: spread.measure } : {}),
      },
    ],
  });
  // Each line is measured as it was broken: the name and the paths by the engine's measure, the details of a language
  // without spaces by the width Typst sets them in.
  const unspaced = writtenUnspaced(model.locale);
  const fits = (
    /** @type {string[]} */ texts,
    /** @type {any} */ style,
    widthOf = typefaces.measure,
  ) => texts.every((text) => widthOf(text, style) <= inner);
  // The name breaks within its width less the room the count takes at its right end.
  const names = typefaces.wrap(component.label, inner - countWidth, type.head);
  const lines = names.map((/** @type {string} */ text) =>
    line(text, type.head, "ink"),
  );
  // The name line carries the file count's field for the renderer to place at its right end.
  if (fileCount !== null) {
    lines[0] = { ...lines[0], fileCount };
  }
  // A note's details run on as one paragraph, the language's semicolon between two, as a step of the explainer reads
  // them (`detailsText`): a part that states many short details takes the lines their text needs, not a line each
  // (the holder, 2026-12-06: every description shorter, and none left off).
  const stated =
    shown === "lead" ? component.details.slice(0, 1) : component.details;
  const details = [
    unspaced
      ? typefaces.detailsParagraph(words, stated, inner, type.body)
      : typefaces.wrap(detailsText(words, stated), inner, type.body),
  ];
  const spread = spreadOf(
    details,
    inner,
    type.body,
    typefaces.typesetWidth,
    unspaced,
  );
  details
    .flat()
    .forEach((/** @type {string} */ text, /** @type {number} */ index) =>
      lines.push(line(text, type.body, "soft", spread[index])),
    );
  return fits(names, type.head) &&
    fits(
      details.flat(),
      type.body,
      unspaced ? typefaces.typesetWidth : typefaces.measure,
    )
    ? lines
    : null;
}

/**
 * Each noted part's note set in a column `width` points wide, or null where one of them has a line wider than the
 * column.
 * @param {any} typefaces
 * @param {any} model
 * @param {any[]} parts
 * @param {number} width
 * @param {string} shown
 * @param {any} type
 * @param {ReadonlyMap<string, { files: number, noFile: string }> | null} [fileCounts]
 */
function notesIn(
  typefaces,
  model,
  parts,
  width,
  shown,
  type,
  fileCounts = null,
) {
  const notes = parts.map((component) => ({
    id: component.id,
    lines: noteLines(
      typefaces,
      model,
      component,
      width,
      shown,
      type,
      fileCounts?.get(component.id) ?? null,
    ),
  }));
  return notes.every(({ lines }) => lines)
    ? /** @type {Array<{ id: string, lines: any[] }>} */ (notes)
    : null;
}

/**
 * The notes set in one column beside the figure, each note whole, from the column's top in the notes' order; null
 * where the column does not hold them all. Each line stands an indent in, on its baseline from the body's top; each
 * note's disc on its first baseline.
 * @param {Array<{ id: string, lines: any[] }>} notes
 * @param {{ x: number, width: number, top: number }} column
 */
function flowed(notes, column, type) {
  const pitch = type.body.line;
  const lines = /** @type {any[]} */ ([]);
  const discs = /** @type {any[]} */ ([]);
  let y = column.top;
  for (const [index, { id, lines: note }] of notes.entries()) {
    const height = (note.length - 1) * pitch;
    if (y + height > SPACE.beside) return null;
    discs.push({ number: index + 1, id, y });
    note.forEach((one, at) =>
      lines.push({
        ...one,
        x: SPACE.indent,
        y: y + at * pitch,
        ...(at === note.length - 1 ? { end: true } : {}),
      }),
    );
    y += height + pitch + SPACE.between;
  }
  // The parts stand at the body's bottom right, the reading alone at its top: the block's last baseline closes on the
  // foot, and the paper the summary leaves stands between the two (the holder, 2026-12-08: 组件清单靠右下). The loop
  // leaves `y` a pitch and a gap past the last baseline, so both come off before the block is moved down.
  const end = y - SPACE.between - pitch;
  const shift = Math.max(0, SPACE.beside - end);
  if (shift > 0) {
    for (const line of lines) line.y += shift;
    for (const disc of discs) disc.y += shift;
  }
  return { ...column, top: column.top + shift, lines, discs };
}

/**
 * A view's summary and its parts' notes beside its figure, in the reading's column at the body's right: the summary
 * across it, within the house's measure, its first baseline a summary's pitch below the body's top, and under it the
 * notes down the column; or null where the column does not hold them, or a line of a note is wider than it. The figure
 * takes its share of the body, a gutter from the notes.
 * @param {any} typefaces
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {any[]} parts the noted parts in their order
 * @param {{ shown: string, size?: number }}  at
 * @param {ReadonlyMap<string, { files: number, noFile: string }> | null} [fileCounts]
 */
export function setBeside(
  typefaces,
  model,
  view,
  parts,
  { shown, size = HOUSE.sizes.text },
  fileCounts = null,
) {
  const type = notesType(size);
  const width = COLUMN;
  const x = HOUSE_BODY.width - width;
  const measure = Math.min(width, HOUSE.plates.measure * type.summary.size) - 1;
  const summary = view.summary
    ? typefaces.wrap(view.summary, measure, type.summary)
    : [];
  const top = summary.length
    ? SPACE.first +
      (summary.length - 1) * type.summary.line +
      SPACE.afterSummary
    : SPACE.first;
  const notes = notesIn(
    typefaces,
    model,
    parts,
    width,
    shown,
    type,
    fileCounts,
  );
  const column = notes && flowed(notes, { x, width, top }, type);
  return (
    column && {
      place: "beside",
      shown,
      size,
      type,
      columns: [column],
      summary: {
        x,
        width,
        text: view.summary,
        lines: summary,
        first: SPACE.first,
      },
      figure: FIGURE,
    }
  );
}

/**
 * The numbers on a figure's cards: each part that has a note, in reading order, row by row from the top and left to
 * right in a row. Each disc stands on its card's top left corner, or where that touches a line, a label, the boundary's
 * frame, another card or another disc, or stands outside the plate's box, on the first corner clockwise that does not;
 * where none is clear it stands on the top left and is reported as touching.
 * @param {any} one the composition the plate takes
 * @param {any[]} parts the parts that have a note
 * @param {{ width: number, height: number }} box the plate's box in px
 */
export function cardNumbers(one, parts, box) {
  const ids = new Set(parts.map(({ id }) => id));
  const cards = one.figure.report.parts
    .filter((/** @type {any} */ part) => ids.has(part.id))
    .toSorted((/** @type {any} */ a, /** @type {any} */ b) =>
      compare([Math.round(a.box.y), a.box.x], [Math.round(b.box.y), b.box.x]),
    );
  const touches = (/** @type {any} */ a, /** @type {any} */ b) =>
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height;
  const within = (/** @type {any} */ a, /** @type {any} */ b) =>
    a.x >= b.x - 0.5 &&
    a.y >= b.y - 0.5 &&
    a.x + a.width <= b.x + b.width + 0.5 &&
    a.y + a.height <= b.y + b.height + 0.5;
  const frame = one.figure.frame;
  const edges = frame
    ? [
        { x: frame.x, y: frame.y + 14, width: frame.width, height: 0 },
        {
          x: frame.x,
          y: frame.y + frame.height,
          width: frame.width,
          height: 0,
        },
        { x: frame.x, y: frame.y + 14, width: 0, height: frame.height - 14 },
        {
          x: frame.x + frame.width,
          y: frame.y + 14,
          width: 0,
          height: frame.height - 14,
        },
      ]
    : [];
  const reach = DISC.radius + DISC.clear;
  /** @type {any[]} */
  const placed = [];
  /** @type {Array<{ number: number, id: string, x: number, y: number }>} */
  const discs = [];
  const moved = [];
  const touching = [];
  for (const [index, { id, box: card }] of cards.entries()) {
    /** @type {Array<[number, number]>} */
    const corners = [
      [card.x, card.y],
      [card.x + card.width, card.y],
      [card.x + card.width, card.y + card.height],
      [card.x, card.y + card.height],
    ];
    const square = ([x, y]) => ({
      x: x - reach,
      y: y - reach,
      width: 2 * reach,
      height: 2 * reach,
    });
    const others = one.figure.rects.filter(
      (/** @type {any} */ rect) => !within(rect, card),
    );
    const clear = (/** @type {[number, number]} */ corner) => {
      const mark = square(corner);
      return (
        corner[0] >= 0 &&
        corner[1] >= 0 &&
        corner[0] <= box.width &&
        corner[1] <= box.height &&
        ![...others, ...edges, ...placed].some((rect) => touches(mark, rect))
      );
    };
    const found = corners.findIndex(clear);
    const [x, y] = corners[Math.max(0, found)];
    if (found > 0) moved.push(id);
    if (found < 0) touching.push(id);
    placed.push(square([x, y]));
    discs.push({ number: index + 1, id, x, y });
  }
  return { order: cards.map(({ id }) => id), discs, moved, touching };
}

/**
 * A view's notes on its plate: one column beside the figure (`PLACES`), tried with each content in turn (`SHOWN`):the
 * notes are set first, in the view's order, and only where they fit is the figure laid out in the box they leave
 * (`figureIn`), at any of its type steps and within one wiring defect of the plate's own; the figure is taken where it
 * holds them, its cards numbered in reading order and the notes set again in that order, and the record says what the
 * figure gave up. A content that would set the same notes
 * as the one before it is not tried again. Hands back the figure, the notes and the discs taken, or none, with the
 * record of what was tried.
 * @param {{ typefaces: any, model: any, view: import("../../plan/views.mjs").View,
 *   planned: { width: number, height: number, step: number, crossings: number, routes: number, reading: string,
 *     details?: boolean },
 *   figureIn: (width: number, height: number, cards?: { details?: boolean }) => any,
 *   fileCounts?: ReadonlyMap<string, { files: number, noFile: string }> | null }} plate the plate without
 *   notes, and its figure in another box
 */
export function notesOf({
  typefaces,
  model,
  view,
  planned,
  figureIn,
  fileCounts = null,
}) {
  const before = {
    step: planned.step,
    crossings: planned.crossings,
    routes: planned.routes,
    details: Boolean(planned.details),
  };
  const tried = [];
  const px = HOUSE.plate.pixelsPerPoint;
  let previous = "";
  for (const shown of SHOWN) {
    // A plate that carries notes draws its cards without their details, each part's description standing in its
    // note (the holder's paradigm of 2026-12-05: the figure left, the descriptions at the upper right); so a first
    // detail alone says no less than cards that say none, and is tried where every detail is too tall for the column.
    const parts = notedParts(view);
    if (!parts.length) continue;
    // What each note holds: every detail its part states, or its first detail alone.
    const content = JSON.stringify(
      parts.map((part) => [
        part.id,
        shown === "lead" ? part.details.slice(0, 1) : part.details,
      ]),
    );
    if (content === previous) continue;
    previous = content;
    const at = PLACES[0];
    const attempt = { place: at.place, columns: at.columns, shown };
    // The notes take the house's text size first, then each smaller size the type allows, a step at a time: a
    // description too long for the column at one size is set a step smaller rather than left off the plate (the
    // holder, 2026-12-08: 字体允许一定的弹性空间). The widest module count that holds the notes at a size wins, and
    // the step is recorded with what was taken.
    const fits = NOTE_SIZES.map((size) => ({
      size,
      set: setBeside(
        typefaces,
        model,
        view,
        parts,
        { shown, size },
        fileCounts,
      ),
    })).find(({ set }) => set);
    const set = fits?.set;
    const box = set && {
      width: Math.round(set.figure * px),
      height: Math.round(HOUSE_BODY.height * px),
    };
    if (!set || !box) {
      tried.push({ ...attempt, why: "length" });
      continue;
    }
    // The figure is laid out with its cards without details, at any type step its engine offers. The notes are taken
    // where it wires within one defect of the plate's own: a dense view gives up type for its descriptions, and at
    // most one crossing or route defect (the holder, 2026-12-06: the second of the three ways).
    const chosen = figureIn(box.width, box.height, { details: false });
    if (!chosen) {
      tried.push({ ...attempt, why: "type" });
      continue;
    }
    if (
      !wiresWithin(
        chosen,
        { rank: [before.crossings, before.routes] },
        WIRING_SLACK,
      )
    ) {
      tried.push({ ...attempt, why: "wiring" });
      continue;
    }
    const { crossings, routes } = chosen.one.layout.measures;
    const gave = {
      ...(chosen.one.step < before.step
        ? { step: before.step - chosen.one.step }
        : {}),
      ...(crossings > before.crossings
        ? { crossings: crossings - before.crossings }
        : {}),
      ...(routes > before.routes ? { routes: routes - before.routes } : {}),
    };
    const numbers = cardNumbers(chosen.one, parts, box);
    if (numbers.order.length !== parts.length) {
      tried.push({ ...attempt, why: "unmatched" });
      continue;
    }
    const ordered = numbers.order.map((id) =>
      parts.find((part) => part.id === id),
    );
    // Set again in the order of the cards' numbers, the notes keep the column their figure was laid out beside.
    const block = setBeside(
      typefaces,
      model,
      view,
      ordered,
      { shown, size: set.size },
      fileCounts,
    );
    if (!block) {
      tried.push({ ...attempt, why: "order" });
      continue;
    }
    return {
      chosen,
      // Every disc of the plate is one size, in points.
      block: {
        ...block,
        disc: { radius: DISC.radius / px, size: DISC.size / px },
      },
      discs: numbers.discs,
      record: {
        ...attempt,
        share: figureShare,
        ...(set.size < HOUSE.sizes.text ? { size: set.size } : {}),
        count: parts.length,
        numbers: numbers.order,
        before,
        ...(Object.keys(gave).length ? { gave } : {}),
        ...(tried.length ? { tried } : {}),
        ...(numbers.moved.length ? { moved: numbers.moved } : {}),
        ...(numbers.touching.length ? { touching: numbers.touching } : {}),
      },
    };
  }
  return {
    record: tried.length
      ? { why: tried.at(-1)?.why, before, tried }
      : { why: "none" },
  };
}
