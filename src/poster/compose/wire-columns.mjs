/**
 * The wires of a column figure.
 *
 * A drawing sheet wires by five rules, and this module keeps them:
 *
 * 1. The sheet has tracks, as a drawing sheet's body does: a wire runs across on a track of its own, and two wires never
 *    run along one track where their runs overlap. Tracks are laid one wire's room apart (`spacing.separation`), nearest
 *    the height each wire wants; a track may be shared by two wires whose stretches across do not meet.
 * 2. A wire leaves and enters each card by the side that takes the fewest turns to its track (`takeSides`,
 *    wire-columns/sides.mjs): the side that faces the other card where the track is level with the card, and the top
 *    or the foot that faces the track where it lies beyond the card. Several wires on one side share it evenly, but
 *    for one drawn straight to its run (`settleOrders`, wire-columns/exchange.mjs). None runs along a card's outline,
 *    which would read as the card's own edge.
 * 3. No relation shares a port with another: a card's side is divided among the relations that leave or enter by it,
 *    each at its own place with its own arrowhead, so a reader follows any one of them from card to card.
 * 4. A relation that spans more than one column crosses the columns between on one straight line, on a track that
 *    crosses none of their cards; a relation that finds no such track goes round the figure by the corridor above or
 *    below the cards.
 * 5. A relation between two cards of one column runs upright inside the column, between the edges that face each
 *    other, or round the column's side where a card stands between them.
 *
 * Every measure here follows from the boxes, the field and the relations; nothing is a given coordinate.
 */
import { lanePitch } from "../../layout/corridors.mjs";
import { drawWires } from "./wire-columns/draw.mjs";
import { labelsOf } from "./wire-columns/labels.mjs";
import { lanesOf } from "./wire-columns/lanes.mjs";
import { portsOf, seatPorts } from "./wire-columns/ports.mjs";
import { rowsOf } from "./wire-columns/rows.mjs";
import { takeSides } from "./wire-columns/sides.mjs";

export { labelSet } from "./wire-columns/labels.mjs";

/**
 * The wires, arrows and labels of a column placement, or null where a wire finds no way.
 * @param {any} cards
 * @param {{ columns: Array<any>, boxes: Map<string, any>, gaps: number[] }} placement
 * @param {Array<any>} relations
 * @param {{ width: number, height: number }} field
 * @param {string} boundaryName
 * @param {number} widest
 * @param {boolean} [oneTurn]
 * @param {boolean} [settle]
 * @param {{ [id: string]: [string, string] } | null} [forced] the side pair some wires are held to, by relation id,
 *   where the composer draws the figure again to compare one exchange (`refined`, columns.mjs)
 */
export function wireColumns(
  cards,
  placement,
  relations,
  field,
  boundaryName,
  widest,
  oneTurn = true,
  settle = true,
  forced = null,
) {
  const { columns, boxes, gaps: widths } = placement;
  const { metrics, label: labelOf } = cards;
  const { wire, spacing } = metrics;
  // Two parallel runs that overlap for a lane's length read as one wire below `ROUTE.alongside`, so a track or a
  // lane is laid no nearer its neighbour than the engine's own lane pitch (`corridors.lanePitch`), not the bare
  // wire separation that only keeps two touching wires apart.
  const SEP = Math.max(10, lanePitch(spacing));
  const PAD = 6;
  const columnAt = new Map();
  columns.forEach((column, index) => column.members.forEach(({ id }) => columnAt.set(id, index)));
  const boxOf = (/** @type {string} */ id) => /** @type {any} */ (boxes.get(id));
  const midOf = (/** @type {string} */ id) => {
    const box = boxOf(id);
    return box.y + box.height / 2;
  };
  const cardsTop = Math.min(...[...boxes.values()].map((box) => box.y));
  const cardsBottom = Math.max(...[...boxes.values()].map((box) => box.y + box.height));
  const lastGap = Math.max(0, columns.length - 2);

  // ---------------------------------------------------------------- the plans
  /** @type {Array<any>} */
  const plans = [];
  for (const relation of relations) {
    // A relation from a part to itself is drawn by no figure (`drawnRelations`, free.mjs).
    if (relation.from === relation.to) continue;
    const a = boxes.get(relation.from);
    const b = boxes.get(relation.to);
    if (!a || !b) continue;
    const ca = /** @type {number} */ (columnAt.get(relation.from));
    const cb = /** @type {number} */ (columnAt.get(relation.to));
    plans.push({
      relation,
      a,
      b,
      ca,
      cb,
      forward: cb > ca,
      same: ca === cb,
      row: 0,
    });
  }

  // ---------------------------------------------------------------- the steps
  // Each step reads the frame and the plans and what the steps before it keep, and writes its choice on the plans or
  // into those keepers; the order below is the order the wiring is decided in.
  const sheet = {
    PAD,
    SEP,
    boxOf,
    boxes,
    cardsBottom,
    cardsTop,
    columnAt,
    columns,
    field,
    labelOf,
    lastGap,
    midOf,
    plans,
    widest,
    widths,
  };
  const lane = lanesOf(sheet);
  const assignRows = rowsOf({ ...sheet, ...lane });
  const port = portsOf({ ...sheet, ...lane });
  const pairs = () => plans.map((plan) => `${plan.exitSide}>${plan.entrySide}`).join(",");
  let sides = takeSides({ ...sheet, forced });
  seatPorts({ ...sheet, ...lane, ...port, assignRows });
  // A side is chosen from the row its wire runs at, and seating the ports moves the row: a wire whose side was chosen
  // before its ports stood may run at a row that side cannot reach, and the drawer then steps it in a gap and crosses
  // the runs beside it. The sides are chosen again from the rows the ports settled, and the ports seated again, until
  // the two agree.
  for (let pass = 0; pass < 4; pass++) {
    const chosen = pairs();
    sides = takeSides({ ...sheet, forced });
    if (pairs() === chosen) break;
    seatPorts({ ...sheet, ...lane, ...port, assignRows });
  }

  // ---------------------------------------------------------------- the boundary
  // The boundary separates the package's parts from the parts outside it, so it is drawn only where the view draws
  // both. It encloses every inside card and the room the placement keeps above them, and stops short of the strip
  // the outside parts stand in.
  const insideCards = [...boxes].filter(([id]) => !cards.outside(id)).map(([, box]) => box);
  const outsideCards = [...boxes].filter(([id]) => cards.outside(id)).map(([, box]) => box);
  const insideLeft = Math.min(...insideCards.map((box) => box.x));
  const insideRight = Math.max(...insideCards.map((box) => box.x + box.width));
  // The outside cards below the frame: those that stand within its width, in the strip the placement keeps.
  const below = outsideCards.filter((box) => box.x + box.width > insideLeft && box.x < insideRight);
  const boundary =
    insideCards.length && outsideCards.length
      ? (() => {
          const pad = spacing.boundaryPad;
          const x = Math.max(0, insideLeft - pad);
          const y = Math.max(
            0,
            Math.min(...insideCards.map((box) => box.y)) - pad - spacing.boundaryHead,
          );
          const foot = Math.min(
            below.length ? Math.min(...below.map((box) => box.y)) - pad : Infinity,
            Math.max(...insideCards.map((box) => box.y + box.height)) + pad,
          );
          return {
            x,
            y,
            width: Math.min(field.width, insideRight + pad) - x,
            height: foot - y,
            name: boundaryName,
            // The parts the figure draws beyond the boundary, which the figure's drawing leaves outside its region.
            outside: [...boxes.keys()].filter((id) => cards.outside(id)),
          };
        })()
      : null;

  const drawn = drawWires({ ...sheet, ...lane, ...port, oneTurn, settle });
  const labelled = labelsOf({ ...sheet, ...lane, ...drawn, boundary, cards, wire });
  if (!labelled) return null;
  return {
    cards: boxes,
    paths: lane.paths,
    arrows: drawn.arrows,
    labels: labelled.labels,
    boundary,
    arrow: wire.arrow,
    unplaced: labelled.unplaced,
    sides,
  };
}
