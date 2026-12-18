/**
 * What makes one drawn column figure better than another (columns.mjs): how near its type stands to the declared
 * size, then what a reader pays to read it, in the house's weights.
 */
import { HOUSE } from "../../../house.mjs";
import { POSTER } from "../../tokens.mjs";

/**
 * How far a step's printed size stands from the size a style states, as the figures are ranked by it. A sheet's names
 * never print under the size its style states: the steps at or above it come first, the nearest of them first, and a
 * step under it only where none at or above it is drawn. A chooser that took the nearest from either side would take a
 * step a hair under the size, which the plate's scale then refuses, and leave the plate a scale whose type prints far
 * over it. A style that states no size ranks the larger step first.
 * @param {number} size the step's name as the plate prints it, in points
 * @param {number | null} declared
 */
export const awayOf = (size, declared) =>
  declared === null ? -size : size >= declared - 1e-9 ? size - declared : 1e6 + declared - size;

/**
 * The order of column figures: the type step nearest the style's card type from above first (`awayOf`), ties to the
 * larger step, then a figure whose cards stand on the sheet's shared rows (`onRows`), then the fewest crossings and
 * route defects, then the gates. A style that states no card type takes the
 * largest step, as the prototype sets its whole sheet at one size.
 * @param {{ cards: any, layout: any, measured: any, drawn: any, aligned: boolean }} candidate
 * @param {number | null} declared the size the style prints a card's name at, in points
 * @param {(step: { name: number }) => number} printed a step's name as the plate prints it
 */
export const rank = (candidate, declared, printed) => {
  const away = awayOf(printed(POSTER.steps[candidate.cards.index]), declared);
  // The cost of a figure's ink, as one number: a crossing is a figure a sheet may carry, a route defect makes a line
  // read as something else, two wires on one line make one line read for two, a bend is the ordinary price of routing, a
  // gate missed is a defect of the plate, and blank
  // paper counts least. The weights are the house's (`rank` in house.json), so the trade between them is declared once
  // and can be read, rather than fixed by the order the keys happen to stand in.
  // A sheet reads as a grid where its cards share few heights: every height beyond the most cards one column holds is
  // a card standing off the rows the others keep.
  const cards = [...candidate.layout.cards.values()];
  const heights = new Set(cards.map((box) => Math.round(box.y + box.height / 2))).size;
  const perColumn = new Map();
  for (const box of cards)
    perColumn.set(Math.round(box.x), (perColumn.get(Math.round(box.x)) ?? 0) + 1);
  const offRows = Math.max(0, heights - Math.max(0, ...perColumn.values()));
  const cost =
    offRows * HOUSE.rank.align +
    candidate.measured.crossings * HOUSE.rank.crossing +
    candidate.measured.shared * HOUSE.rank.shared +
    (candidate.measured.routeDefects.length +
      candidate.measured.outline +
      candidate.measured.returns) *
      HOUSE.rank.route +
    candidate.measured.bends * HOUSE.rank.bend +
    candidate.drawn.misses.length * HOUSE.rank.miss +
    (candidate.drawn.balance.emptyShare + candidate.drawn.balance.holes) * HOUSE.rank.air;
  // Of two figures at one type size, the cheaper wins. Standing on shared rows is one term of that cost (`offRows`),
  // not a gate before it: a gate would let a figure on rows with many crossings beat one a height off the rows with
  // few, and the search that moves parts between columns, which weighs cost alone, would chase a different sheet.
  return [away, -candidate.cards.index, cost];
};
