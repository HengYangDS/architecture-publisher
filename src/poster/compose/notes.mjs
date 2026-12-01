import { HOUSE, HOUSE_BODY, HOUSE_FRAME } from "../../house.mjs";
import { wordsOf, writtenUnspaced } from "../../locale.mjs";
import { compare } from "../plate.mjs";
import { spreadOf } from "../spread.mjs";
import { POSTER } from "../tokens.mjs";
import { wiresNoWorse } from "./rank.mjs";

/**
 * A plate's part notes (docs/research/part-notes.md): each part of the view that states details or claims paths has
 * a note on the plate, its name, its details and its paths, set beside the figure or under it, and a numbered disc on
 * its card's corner that the note repeats. Where the notes stand is tried in a declared order, the first whose notes
 * fit and whose figure keeps the type step and the wiring of the plate without them taken; what each try needs is laid
 * out only when the one before it failed, and the plate's record says what was taken and why each earlier try failed.
 * A plate drawn as a matrix, a radial figure or a spine keeps its figure without notes.
 */

/** The body's grid: twelve modules with the house's gutter between two, which stands between figure and notes too. */
export const GRID = Object.freeze({ modules: 12, gutter: 40 });
const MODULE = (HOUSE_BODY.width - (GRID.modules - 1) * GRID.gutter) / GRID.modules;

/**
 * The width in points of `count` modules of the grid and the gutters between them.
 * @param {number} count
 */
export const spanOf = (count) => count * MODULE + (count - 1) * GRID.gutter;

/**
 * Where a plate's notes stand, in the order a plate tries them, each with the content first fullest (`SHOWN`): one
 * column beside the figure, the narrowest of three to five modules that holds the view's summary and the notes; two
 * columns of three modules, the notes flowing from the first into the second where one is full, the figure in the six
 * modules left; and a band under the figure, which keeps its width and gives up height, of two to four columns
 * balanced in height, the shortest band taken.
 * @type {ReadonlyArray<{ place: "beside", columns: number, modules: readonly number[] }
 *   | { place: "below", columns: readonly number[] }>}
 */
const PLACES = Object.freeze([
  Object.freeze({ place: "beside", columns: 1, modules: Object.freeze([3, 4, 5]) }),
  Object.freeze({ place: "beside", columns: 2, modules: Object.freeze([3]) }),
  Object.freeze({ place: "below", columns: Object.freeze([2, 3, 4]) }),
]);

/**
 * What a note holds, fullest first: every detail and the paths its part claims; every detail, the paths left out; the
 * part's first detail alone, whole. A part with nothing a note of that content holds has no note and no number.
 */
const SHOWN = Object.freeze(["all", "details", "lead"]);

/**
 * The notes' type in points: the summary as the plate's reading sets it, each note's name in the text size's
 * semibold, its details at the text size, its paths at the small size on its last line, at the text's pitch.
 */
const TYPE = Object.freeze({
  summary: Object.freeze({
    size: HOUSE.summary.size,
    weight: 400,
    line: HOUSE.summary.pitch,
    face: "serif",
  }),
  head: Object.freeze({ size: HOUSE.sizes.text, weight: 700, line: HOUSE.text.pitch }),
  body: Object.freeze({ size: HOUSE.sizes.text, weight: 400, line: HOUSE.text.pitch }),
  places: Object.freeze({ size: HOUSE.sizes.small, weight: 400, line: HOUSE.text.pitch }),
});

/**
 * The notes' spacing in points, each baseline from the body's top: a column's first, a summary's pitch below it as
 * the reading's; a note's lowest beside the figure, at the body's foot less a descent, where the figure ends too, and
 * under it, one gutter above the key's line, which a band runs the width of; from a summary's last baseline to the
 * first note's; the space added between two notes; the indent a note's text stands at, its disc in it; a line's
 * ascent over its baseline; and the space between two paths.
 */
const SPACE = Object.freeze({
  first: HOUSE.summary.pitch,
  beside: HOUSE_BODY.height - 4,
  below: HOUSE_FRAME.key - HOUSE_BODY.y - GRID.gutter,
  afterSummary: HOUSE.summary.pitch + 8,
  between: 4,
  indent: 24,
  ascent: 12,
  paths: "   ",
});

/**
 * A number's disc, one size on every card and before every note of a plate: its radius and the size of its number,
 * in the figure's px, and the paper it keeps from any other mark on a card's corner.
 */
export const DISC = Object.freeze({ radius: 12, size: POSTER.floor, clear: 3 });

/**
 * The parts of a view that have a note of the content shown, in the view's order: each that states a detail, or for
 * every detail and path, also each that claims a path.
 * @param {import("../../plan/views.mjs").View} view
 * @param {string} shown
 */
export const notedParts = (view, shown) =>
  view.components.filter(
    (component) => component.details.length || (shown === "all" && component.files.length),
  );

/**
 * A path line broken after its slashes, where a path is wider than its line.
 * @param {any} typefaces
 * @param {string} text
 * @param {number} width
 */
function pathLines(typefaces, text, width) {
  const lines = [""];
  for (const piece of text.split(/(?<=\/)/u)) {
    const joined = lines[lines.length - 1] + piece;
    if (lines[lines.length - 1] && typefaces.measure(joined, TYPE.places) > width)
      lines.push(piece);
    else lines[lines.length - 1] = joined;
  }
  return lines;
}

/**
 * The lines of one note in a column `width` points wide, each its runs: the name in ink, the details and the paths
 * in the soft ink. The details are set as a card sets them (spread.mjs): in a language written without spaces
 * between words, every line but a detail's last names the measure it is spread to. The paths stand on one line, as
 * many as it holds in their order and then how many more the index lists; a first path wider than the line breaks
 * after its slashes. Null where a line, a word or a stretch of a path between two slashes, is wider than the column
 * within its indent, since text is never shrunk.
 * @param {any} typefaces
 * @param {any} model
 * @param {any} component
 * @param {number} width
 * @param {string} shown
 */
function noteLines(typefaces, model, component, width, shown) {
  const words = wordsOf(model.locale);
  const inner = width - SPACE.indent - 1;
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
  const names = typefaces.wrap(component.label, inner, TYPE.head);
  const lines = names.map((/** @type {string} */ text) => line(text, TYPE.head, "ink"));
  const set = unspaced ? typefaces.detailParagraph : typefaces.detailLines;
  const details = (shown === "lead" ? component.details.slice(0, 1) : component.details).map(
    (/** @type {[string, string[]]} */ [name, values]) =>
      set(words, name, values, inner, TYPE.body),
  );
  const spread = spreadOf(details, inner, TYPE.body, typefaces.typesetWidth, unspaced);
  details
    .flat()
    .forEach((/** @type {string} */ text, /** @type {number} */ index) =>
      lines.push(line(text, TYPE.body, "soft", spread[index])),
    );
  const files = shown === "all" ? component.files : [];
  const more = (/** @type {number} */ count) =>
    count ? `${SPACE.paths}${words.morePaths(count)}` : "";
  let held = 0;
  while (
    held < files.length &&
    typefaces.measure(
      files.slice(0, held + 1).join(SPACE.paths) + more(files.length - held - 1),
      TYPE.places,
    ) <= inner
  )
    held += 1;
  const places = held
    ? [files.slice(0, held).join(SPACE.paths) + more(files.length - held)]
    : files.length
      ? pathLines(typefaces, files[0] + more(files.length - 1), inner)
      : [];
  for (const text of places) lines.push(line(text, TYPE.places, "soft"));
  return fits(names, TYPE.head) &&
    fits(details.flat(), TYPE.body, unspaced ? typefaces.typesetWidth : typefaces.measure) &&
    fits(places, TYPE.places)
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
 */
function notesIn(typefaces, model, parts, width, shown) {
  const notes = parts.map((component) => ({
    id: component.id,
    lines: noteLines(typefaces, model, component, width, shown),
  }));
  return notes.every(({ lines }) => lines)
    ? /** @type {Array<{ id: string, lines: any[] }>} */ (notes)
    : null;
}

/**
 * Notes set into columns beside the figure, each note whole: in turn from the first column's top while a column holds them, then on
 * from the next column's top; or null where the last column does not hold the rest, or a column is left empty, since a
 * further column stands only for the notes the one before it does not hold. Each line stands an indent in, on its
 * baseline from the body's top; each note's disc on its first baseline.
 * @param {Array<{ id: string, lines: any[] }>} notes
 * @param {Array<{ x: number, width: number, top: number }>} columns
 */
function flowed(notes, columns) {
  const pitch = TYPE.body.line;
  const set = columns.map(({ x, width }) => ({
    x,
    width,
    lines: /** @type {any[]} */ ([]),
    discs: /** @type {any[]} */ ([]),
  }));
  let column = 0;
  let y = columns[0].top;
  for (const [index, { id, lines }] of notes.entries()) {
    const height = (lines.length - 1) * pitch;
    if (set[column].lines.length && y + height > SPACE.beside && column + 1 < columns.length) {
      column += 1;
      y = columns[column].top;
    }
    if (y + height > SPACE.beside) return null;
    set[column].discs.push({ number: index + 1, id, y });
    lines.forEach((one, at) =>
      set[column].lines.push({ ...one, x: SPACE.indent, y: y + at * pitch }),
    );
    y += height + pitch + SPACE.between;
  }
  return set.every((one) => one.lines.length) ? set : null;
}

/**
 * A view's summary and its parts' notes beside its figure, in `columns` columns of `modules` modules at the body's
 * right: the summary across them within the house's measure, its first baseline a summary's pitch below the body's
 * top, and under it the notes flowing from the first column into the next; or null where they do not hold them, or a
 * line of a note is wider than its column. The figure takes the modules left, a gutter from the notes.
 * @param {any} typefaces
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 * @param {any[]} parts the noted parts in their order
 * @param {{ modules: number, columns: number, shown: string }} at
 */
export function setBeside(typefaces, model, view, parts, { modules, columns, shown }) {
  const width = spanOf(modules);
  const span = spanOf(modules * columns);
  const x = HOUSE_BODY.width - span;
  const measure = Math.min(span, HOUSE.edition.measure * TYPE.summary.size) - 1;
  const summary = view.summary ? typefaces.wrap(view.summary, measure, TYPE.summary) : [];
  const top = summary.length
    ? SPACE.first + (summary.length - 1) * TYPE.summary.line + SPACE.afterSummary
    : SPACE.first;
  const notes = notesIn(typefaces, model, parts, width, shown);
  const set =
    notes &&
    flowed(
      notes,
      Array.from({ length: columns }, (_, index) => ({
        x: x + index * (width + GRID.gutter),
        width,
        top,
      })),
    );
  return (
    set && {
      place: "beside",
      shown,
      modules,
      columns: set,
      summary: { x, width: span, text: view.summary, lines: summary, first: SPACE.first },
      figure: spanOf(GRID.modules - modules * columns),
    }
  );
}

/**
 * The notes in a band of `count` columns across the body under the figure (as a drawing sheet sets its parts list at
 * its foot): each column `12 / count` modules wide, the notes down each column in their order and then across, split
 * where the tallest column is shortest, every column's first baseline at one height and the tallest column's last a
 * gutter above the key's line. `below` is the height the figure gives up: the band's from its top and a gutter.
 * Null where a line of a note is wider than its column.
 * @param {any} typefaces
 * @param {any} model
 * @param {any[]} parts the noted parts in their order
 * @param {{ count: number, shown: string }} at
 */
export function setBelow(typefaces, model, parts, { count, shown }) {
  const width = spanOf(GRID.modules / count);
  const pitch = TYPE.body.line;
  const notes = notesIn(typefaces, model, parts, width, shown);
  if (!notes) return null;
  // The height of the notes from `from` up to `to` in one column; a column holds one note at least.
  const tall = (/** @type {number} */ from, /** @type {number} */ to) =>
    (notes.slice(from, to).reduce((sum, { lines }) => sum + lines.length, 0) - 1) * pitch +
    (to - from - 1) * SPACE.between;
  /** @type {Map<string, { height: number, cuts: number[] }>} */
  const memo = new Map();
  const split = (/** @type {number} */ from, /** @type {number} */ left) => {
    const key = `${from}|${left}`;
    if (!memo.has(key)) {
      let best = { height: tall(from, notes.length), cuts: /** @type {number[]} */ ([]) };
      if (left > 1)
        for (let to = from + 1; to < notes.length; to += 1) {
          const rest = split(to, left - 1);
          const height = Math.max(tall(from, to), rest.height);
          if (height < best.height) best = { height, cuts: [to, ...rest.cuts] };
        }
      memo.set(key, best);
    }
    return /** @type {{ height: number, cuts: number[] }} */ (memo.get(key));
  };
  const { height, cuts } = split(0, count);
  const first = SPACE.below - height;
  const bounds = [0, ...cuts, notes.length];
  const columns = bounds.slice(0, -1).map((start, column) => ({
    x: column * (width + GRID.gutter),
    width,
    lines: /** @type {any[]} */ ([]),
    discs: /** @type {any[]} */ ([]),
  }));
  columns.forEach((column, index) => {
    let y = first;
    for (let at = bounds[index]; at < bounds[index + 1]; at += 1) {
      column.discs.push({ number: at + 1, id: notes[at].id, y });
      notes[at].lines.forEach((one, line) =>
        column.lines.push({ ...one, x: SPACE.indent, y: y + line * pitch }),
      );
      y += (notes[at].lines.length - 1) * pitch + pitch + SPACE.between;
    }
  });
  return {
    place: "below",
    shown,
    count,
    height,
    columns,
    below: HOUSE_BODY.height - first + SPACE.ascent + GRID.gutter,
  };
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
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  const within = (/** @type {any} */ a, /** @type {any} */ b) =>
    a.x >= b.x - 0.5 &&
    a.y >= b.y - 0.5 &&
    a.x + a.width <= b.x + b.width + 0.5 &&
    a.y + a.height <= b.y + b.height + 0.5;
  const frame = one.figure.frame;
  const edges = frame
    ? [
        { x: frame.x, y: frame.y + 14, width: frame.width, height: 0 },
        { x: frame.x, y: frame.y + frame.height, width: frame.width, height: 0 },
        { x: frame.x, y: frame.y + 14, width: 0, height: frame.height - 14 },
        { x: frame.x + frame.width, y: frame.y + 14, width: 0, height: frame.height - 14 },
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
    const others = one.figure.rects.filter((/** @type {any} */ rect) => !within(rect, card));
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
 * Whether a summary set beside its figure still stands within the figure's height once a band under the figure has
 * taken some: its lines in the column the figure leaves, a summary's pitch each.
 * @param {any} typefaces
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, reading: string }} planned the plate without notes
 * @param {number} height the figure's height in points
 */
function readingHolds(typefaces, view, planned, height) {
  if (planned.reading !== "set" || !view.summary) return true;
  const column = HOUSE_BODY.width - planned.width / HOUSE.plate.pixelsPerPoint - GRID.gutter;
  const measure = Math.min(column, HOUSE.edition.measure * TYPE.summary.size) - 1;
  return typefaces.wrap(view.summary, measure, TYPE.summary).length * TYPE.summary.line <= height;
}

/**
 * A view's notes on its plate, by the declared order of places (`PLACES`) for each content in turn (`SHOWN`): for each
 * try the notes are set first, in the view's order, and only where they fit is the figure laid out in the box they
 * leave (`figureIn`), at the plate's type step or a larger one; the figure is taken where it wires no worse than the
 * plate without notes, its cards numbered in reading order and the notes set again in that order. A content that
 * would set the same notes as the one before it is not tried again. Hands back the figure, the notes and the discs
 * taken, or none, with the record of what was tried.
 * @param {{ typefaces: any, model: any, view: import("../../plan/views.mjs").View,
 *   planned: { width: number, height: number, step: number, crossings: number, routes: number, reading: string,
 *     details?: boolean },
 *   figureIn: (width: number, height: number) => any }} plate the plate without notes, and its figure in another box
 */
export function notesOf({ typefaces, model, view, planned, figureIn }) {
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
    // Notes say no less than the cards they replace: where the plate without them sets every detail on its cards, a
    // part's first detail alone is not tried.
    if (shown === "lead" && planned.details) continue;
    const parts = notedParts(view, shown);
    if (!parts.length) continue;
    // What each note holds: without paths, notes of parts that claim none are the notes of every detail and path,
    // and the first detail of parts that state one each is every detail.
    const content = JSON.stringify(
      parts.map((part) => [
        part.id,
        shown === "lead" ? part.details.slice(0, 1) : part.details,
        shown === "all" ? part.files : [],
      ]),
    );
    if (content === previous) continue;
    previous = content;
    for (const at of PLACES) {
      const { place } = at;
      // A further column stands only for what one column of its modules does not hold, so where one holds the notes
      // two are not tried: the column beside was, at no narrower figure.
      if (
        at.place === "beside" &&
        at.columns > 1 &&
        setBeside(typefaces, model, view, parts, { modules: at.modules[0], columns: 1, shown })
      )
        continue;
      /** @type {(ordered: any[]) => any} */
      const setIn = (ordered) =>
        at.place === "beside"
          ? at.modules
              .map((count) =>
                setBeside(typefaces, model, view, ordered, {
                  modules: count,
                  columns: at.columns,
                  shown,
                }),
              )
              .find(Boolean)
          : at.columns
              .filter((count) => count <= ordered.length)
              .map((count) => setBelow(typefaces, model, ordered, { count, shown }))
              .reduce(
                (/** @type {any} */ best, band) =>
                  band && (!best || band.height < best.height) ? band : best,
                null,
              );
      const columns = at.place === "beside" ? at.columns : undefined;
      const attempt = { place, columns, shown };
      const set = setIn(parts);
      const box = set && {
        width: place === "beside" ? Math.round(set.figure * px) : planned.width,
        height:
          place === "beside"
            ? Math.round(HOUSE_BODY.height * px)
            : planned.height - Math.round(set.below * px),
      };
      if (
        !set ||
        !box ||
        box.height <= 0 ||
        (place === "below" && !readingHolds(typefaces, view, planned, box.height / px))
      ) {
        tried.push({ ...attempt, why: "length" });
        continue;
      }
      // The figure is laid out at the plate's type step or a larger one; one that comes back smaller is refused all the
      // same.
      const chosen = figureIn(box.width, box.height);
      if (!chosen || chosen.one.step < before.step) {
        tried.push({ ...attempt, why: "type" });
        continue;
      }
      if (!wiresNoWorse(chosen, { rank: [before.crossings, before.routes] })) {
        tried.push({ ...attempt, why: "wiring" });
        continue;
      }
      const numbers = cardNumbers(chosen.one, parts, box);
      if (numbers.order.length !== parts.length) {
        tried.push({ ...attempt, why: "unmatched" });
        continue;
      }
      const ordered = numbers.order.map((id) => parts.find((part) => part.id === id));
      // Set again in the order of the cards' numbers, the notes keep the place their figure was laid out beside.
      const block =
        at.place === "beside"
          ? setBeside(typefaces, model, view, ordered, {
              modules: set.modules,
              columns: at.columns,
              shown,
            })
          : setBelow(typefaces, model, ordered, { count: set.count, shown });
      if (!block || (place === "below" && block.below > set.below)) {
        tried.push({ ...attempt, why: "order" });
        continue;
      }
      return {
        chosen,
        // The band keeps the height its figure was laid out above; every disc of the plate is one size, in points.
        block: {
          ...block,
          ...(place === "below" ? { below: set.below } : {}),
          disc: { radius: DISC.radius / px, size: DISC.size / px },
        },
        discs: numbers.discs,
        record: {
          place,
          columns: block.columns.length,
          ...(place === "beside" ? { modules: set.modules } : {}),
          shown,
          count: parts.length,
          numbers: numbers.order,
          before,
          ...(tried.length ? { tried } : {}),
          ...(numbers.moved.length ? { moved: numbers.moved } : {}),
          ...(numbers.touching.length ? { touching: numbers.touching } : {}),
        },
      };
    }
  }
  return { record: tried.length ? { why: tried.at(-1)?.why, before, tried } : { why: "none" } };
}
