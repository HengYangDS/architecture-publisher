import { refuse } from "../refusal.mjs";

/**
 * Corridors: where a relation that passes rows runs past them (channels.mjs builds the wires that use them).
 * @typedef {import("./channels.mjs").Channel} Channel
 * @typedef {import("./channels.mjs").Wire} Wire
 */

/**
 * A column gap, empty cell or lane beyond the outermost cards (`corridors`) that is free in every row a long
 * relation passes; each is used once per row range. Of the free ones, a corridor crosses the fewest wires, then runs shortest. A
 * corridor lies inside the content width: the lattice is centred on the
 * columns its cards use, so a gap past its last used column can fall outside
 * the figure, and a wire there runs off the page.
 * @param {any} input
 * @param {number} first
 * @param {number} last
 * @param {number} x1
 * @param {number} x2
 * @param {Array<{ x: number, first: number, last: number }>} taken
 * @param {{ channels: Channel[], straights: Array<{ row: number, left: { x: number, width: number },
 *   right: { x: number }, label: { width: number } }>, enclosed: boolean }} wired the channels' wires and the straight arrows so far, and whether
 *   both ends of this one lie inside the boundary
 */
export function corridor(input, first, last, x1, x2, taken, wired) {
  const { box, order, frame, spacing } = input;
  const candidates = corridors(input, wired.enclosed);
  const cards = [...box.values()];
  const [least, most] =
    input.around === false
      ? [Math.min(...cards.map(({ x }) => x)), Math.max(...cards.map(({ x, width }) => x + width))]
      : [spacing.clear, input.contentWidth - spacing.clear];
  const inside = (x) => x >= least && x <= most;
  // Within the boundary a corridor keeps one separation from its edge. Beyond
  // it, a wire the medium draws keeps the lane's two, or it reads as a second
  // edge; where Archify draws the routes, the corridor only reserves a gap. A
  // wire between two parts inside never stands beyond it: the boundary is drawn
  // round the wire, so there the wire keeps its distance from the cards alone.
  const beyond = input.lanes ? 2 : 1;
  const fromFrame = (x) =>
    !frame ||
    (wired.enclosed && (x < frame[0] || x > frame[1])) ||
    frame.every(
      (edge) =>
        Math.abs(edge - x) >= (x < frame[0] || x > frame[1] ? beyond : 1) * spacing.separation,
    );
  // The label of a straight arrow stands in the middle of its gap: a wire the medium draws passes beside the label, or
  // by another gap.
  const labelled = (input.lanes ? wired.straights : [])
    .filter(({ row }) => row > first && row < last)
    .map(({ left, right, label }) => ({
      x: (left.x + left.width + right.x) / 2,
      reach: label.width / 2 + spacing.labelClear,
    }));
  const free = (x) =>
    inside(x) &&
    order
      .slice(first + 1, last)
      .every((row) =>
        row.every((id) => x < box.get(id).x - 12 || x > box.get(id).x + box.get(id).width + 12),
      ) &&
    fromFrame(x) &&
    labelled.every(({ x: middle, reach }) => Math.abs(x - middle) >= reach) &&
    !taken.some(
      (use) =>
        Math.abs(use.x - x) < spacing.separation && use.first <= last - 1 && first <= use.last - 1,
    );
  const cost = (x) =>
    Math.abs(x1 - x) +
    Math.abs(x - x2) +
    (Math.abs(x - x1) > 0.5 ? 120 : 0) +
    (Math.abs(x - x2) > 0.5 ? 120 : 0);
  // A wire whose ends lie on either side of the corridor in a channel the
  // corridor runs through crosses it, as does a straight arrow across a gap it
  // passes; ports are not spread yet, so card centres stand for them.
  const crossings = (x) => {
    let count = 0;
    for (let index = first; index < last; index += 1) {
      const [top, bottom] = [index === first ? x1 : x, index === last - 1 ? x2 : x];
      for (const made of wired.channels[index]?.wires ?? [])
        if (crosses(made, top, bottom)) count += 1;
    }
    for (const straight of wired.straights)
      if (
        straight.row > first &&
        straight.row < last &&
        x > straight.left.x + straight.left.width &&
        x < straight.right.x
      )
        count += 1;
    return count;
  };
  // Where the medium draws the wire, of corridors that cross as few and run as
  // short, the one with the most paper beside the cards of the rows it passes
  // comes first: a wire close to one card's side reads as that card's edge.
  const passed = order.slice(first + 1, last).flat();
  const clearance = (x) =>
    input.lanes
      ? Math.min(
          ...passed.map((id) => Math.max(box.get(id).x - x, x - box.get(id).x - box.get(id).width)),
        )
      : 0;
  const ranked = candidates
    .filter(free)
    .map((x) => ({ x, crossings: crossings(x), cost: cost(x), clearance: clearance(x) }))
    .sort(
      (a, b) =>
        a.crossings - b.crossings || a.cost - b.cost || b.clearance - a.clearance || a.x - b.x,
    );
  const chosen = ranked[0]?.x;
  if (chosen === undefined)
    refuse(
      "layout_channel_unroutable",
      `A relation from row ${first + 1} to row ${last + 1} has no free corridor inside the figure. ` +
        "Reorder the tiers or split the view.",
    );
  taken.push({ x: chosen, first, last });
  return chosen;
}

/**
 * The corridors a long relation may take: each column gap and its sides, each slot's
 * middle, and a lane beyond the outermost cards and the boundary on each side, twice as far from them as two
 * parallel wires: where every gap a corridor could pass is crossed, it runs around the figure instead. At one
 * separation from the boundary it read as a second, solid edge. A wire the boundary takes in runs round the cards.
 * @param {any} input
 * @param {boolean} enclosed
 */
function corridors(input, enclosed) {
  const { gridLeft, pitch, columns, slots, cardWidth, box, frame, spacing } = input;
  const gap = pitch - cardWidth;
  const candidates = [];
  for (let column = -1; column <= columns; column += 1)
    for (const offset of [0, -12, 12])
      candidates.push(gridLeft + column * pitch - gap / 2 + offset);
  for (let position = 0; position < slots; position += 1)
    candidates.push(gridLeft + (position / 2) * pitch + cardWidth / 2);
  const cards = [...box.values()];
  const [left, right] = (enclosed ? null : frame) ?? [
    Math.min(...cards.map((card) => card.x)),
    Math.max(...cards.map((card) => card.x + card.width)),
  ];
  candidates.push(left - 2 * spacing.separation, right + 2 * spacing.separation);
  return candidates;
}

/**
 * Whether a corridor running from x `top` to x `bottom` through a channel must
 * cross wire `made` there: a U wire whose span holds the corridor's end on its
 * side, or any other wire with a pair of ends the corridor separates.
 * @param {Wire} made
 * @param {number} top
 * @param {number} bottom
 */
function crosses(made, top, bottom) {
  if (made.type === "u-down" || made.type === "u-up") {
    const down = made.type === "u-down";
    const [a, b] = (down ? made.top : made.bottom).map(({ x }) => x).sort((p, q) => p - q);
    const end = down ? top : bottom;
    return end > a + 0.5 && end < b - 0.5;
  }
  return made.top.some(({ x: p }) => made.bottom.some(({ x: q }) => (top - p) * (bottom - q) < 0));
}
