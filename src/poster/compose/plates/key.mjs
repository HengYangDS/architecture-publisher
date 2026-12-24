/**
 * A plate's key and what a build says of its lines (plates.mjs): the codes and marks the figure uses, the legend that
 * names them, and the gutter its labels take.
 */
import { presentation } from "../../../kinds.mjs";
import { wordsOf } from "../../../locale.mjs";
import { two } from "../../../names.mjs";
import { keyLine, stripKey } from "../../strip.mjs";
import { POSTER, colorsOf, figureStyles, linesOf } from "../../tokens.mjs";
import { matrixKey, matrixSample } from "../matrix.mjs";

/**
 * The number of each part a plate draws, as a drawing set's schedule names it: the letter of its kind's category
 * (src/categories.json), counted in the order the parts stand on the sheet, reading across each row of cards. A plate
 * that draws the parts of one category in two rows numbers them in reading order, so a reader finds the code of a card
 * and the code of its line in the schedule by the same number.
 * @param {any} model
 * @param {Array<{ id: string, box: { x: number, y: number } }>} parts
 * @returns {Array<{ id: string, code: string, x: number, y: number }>}
 */
export function designCodesOf(model, parts) {
  const ordered = [...parts].sort(
    (one, other) => one.box.y - other.box.y || one.box.x - other.box.x,
  );
  const counts = new Map();
  return ordered.map((part) => {
    const component = model.components.find((/** @type {any} */ one) => one.id === part.id);
    const letter = component ? presentation(model, component).letter : "S";
    const count = (counts.get(letter) ?? 0) + 1;
    counts.set(letter, count);
    return { id: part.id, code: `${letter}${count}`, x: part.box.x, y: part.box.y };
  });
}

/**
 * The mark of each relation a plate draws with its label, as a drawing set numbers its relations: R and the label's
 * place in reading order, with the box the label stands in. A relation other relations already lead to is marked in
 * parentheses, as a drawing marks a reference dimension, one it repeats or derives from others shown (ASME Y14.5-2018
 * §4.4.6; ISO 129-1's auxiliary dimension).
 * @param {Array<{ relations: string[], implied?: true, box: { x: number, y: number, width: number, height: number } }>} labels
 * @returns {Array<{ relations: string[], mark: string, box: { x: number, y: number, width: number, height: number } }>}
 */
export function relationMarksOf(labels) {
  const ordered = [...labels].sort(
    (one, other) => one.box.y - other.box.y || one.box.x - other.box.x,
  );
  return ordered.map((label, at) => ({
    relations: label.relations,
    mark: label.implied ? `(R${at + 1})` : `R${at + 1}`,
    box: label.box,
  }));
}

/**
 * The width of the column that holds a figure's tier labels: the widest label at
 * the largest tier size plus the lettered ring before it, and never more than the
 * token's column. A column wide enough for the longest label any model might
 * have leaves a blank strip down the plate beside short labels.
 * @param {any} typefaces
 * @param {string[]} labels
 */
export function gutterFor(typefaces, labels) {
  if (!labels.length) return 0;
  const tier = figureStyles(/** @type {any} */ (POSTER.steps.at(-1))).tier;
  const widest = Math.max(...labels.map((label) => typefaces.measure(label, tier)));
  return Math.min(POSTER.spacing.rowColumn, Math.ceil((widest + 64) / 8) * 8);
}

/**
 * The key's entries: what a plate shows and cannot say where it stands. First the marks its strips and lines show,
 * where the plates draw strips. Then the lighter line of a relation that other relations of the view already lead
 * to, where the figure draws one; a joint's dot and a crossing's arch, where the figure draws them; the boundary, where the figure draws it, by the shape the table of lines names
 * for its row; the ground of a part outside it, where the view shows a part on that ground; and the statuses
 * present, each by its row's shape. The key lists no kind, since every card sets its kind's icon before the kind's
 * label. A plate drawn as a matrix draws no line: its key names its cells' marks in place of the lines' samples, and
 * draws the boundary and the statuses as the matrix draws them. On a plate drawn as a spine the heavy line is the
 * path along its stations, not the lines into the hub (`drawLines`), and the key names it so, with or without strips.
 * @param {any} model
 * @param {import("../../../plan/views.mjs").View} view
 * @param {string} boundary
 * @param {import("../../strip.mjs").Style} drawn the style the plate is drawn in
 * @param {readonly string[]} rows the rows of the table of lines the figure draws
 * @param {{ matrix?: { side: number }, spine?: boolean }} figure the measures of the cells of a figure drawn as a
 *   matrix, or whether it is drawn as a spine
 */
export function legendOf(model, view, boundary, drawn, rows, { matrix, spine }) {
  const words = wordsOf(model.locale);
  const lines = linesOf(drawn.lines);
  const keyed = (row) => (rows.includes(row) ? lines.key(row) : null);
  const key = matrix
    ? matrixKey(model, view, drawn, rows, matrix)
    : stripKey(model, view, drawn, spine ? rows.filter((row) => row !== "emphasis") : rows);
  if (spine && keyed("emphasis")) key.push(keyLine(drawn, "emphasis", words.spine.path));
  if (keyed("implied")) key.push(keyLine(drawn, "implied", words.implied));
  // A line that ends on another of the same relations is drawn with a dot there, and two that cross without joining
  // with an arch in the shorter: a reader tells the one from the other only once the key has said which is which.
  for (const row of /** @type {const} */ (["joint", "crossing"])) {
    const shape = keyed(row);
    if (shape)
      key.push({
        shape,
        color: colorsOf(drawn.tokens).line,
        weight: lines.stroke(),
        label: words[row],
      });
  }
  /** A row's sample: the shape its row of lines names, or the mark a matrix draws for it. */
  const sample = (row, shape) => (matrix ? matrixSample(drawn, matrix, row) : { shape });
  const frame = keyed("boundary");
  if (frame) key.push({ ...sample("boundary", frame), label: words.inside(boundary) });
  // Two sorts of part stand on the outside ground, and the key says of each what is true of it: a part outside
  // the repository stands outside the boundary's frame; a neighbour that a group's view shows as context lies
  // inside the repository and outside the group.
  if (view.components.some((component) => presentation(model, component).outside))
    key.push({ shape: "outside", label: words.outside });
  if (view.components.some((component) => component.context))
    key.push({ shape: "outside", label: words.context });
  for (const status of /** @type {const} */ (["planned", "retired"])) {
    const shape = keyed(status);
    if (shape) key.push({ ...sample(status, shape), label: words[status] });
  }
  return key;
}

/**
 * What a build says of its plates' lines: each relation whose count of cited files has no clear place, by plate,
 * and each row of the table of lines that a plate draws and no work has tested.
 * @param {Array<{ page: number, lines: string[], touching: string[] }>} plates
 * @param {import("../../strip.mjs").Style} style the style the plates are drawn in
 * @returns {Array<import("../../../refusal.mjs").Problem>}
 */
export function lineWarnings(plates, style) {
  const number = ({ page }) => two(page);
  /** @type {Array<import("../../../refusal.mjs").Problem>} */
  const touching = plates.flatMap((plate) =>
    plate.touching.map((id) => ({
      code: "citation_count_touches",
      path: `/plates/${number(plate)}/relations/${id}`,
      message: `Plate ${number(plate)}: the number of files relation ${id} cites has no clear place and touches another mark.`,
    })),
  );
  /** @type {Array<import("../../../refusal.mjs").Problem>} */
  const untested = linesOf(style.lines)
    .untested()
    .flatMap(({ id, meaning }) => {
      const drawing = plates.filter(({ lines }) => lines.includes(id)).map(number);
      return drawing.length
        ? [
            {
              code: "line_row_untested",
              message: `Plates ${drawing.join(", ")} draw the pattern of ${meaning}, which no work has tested.`,
            },
          ]
        : [];
    });
  return [...touching, ...untested];
}
