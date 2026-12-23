/**
 * Hand-drawn strokes for the `notebook` figure: the prototype's deterministic wobble, in the figure's own pixels.
 * No random source is read: the same seed gives the same points on every build.
 */

/** The prototype's wobble: a signed number in [-1, 1) from a seed. */
const rnd = (/** @type {number} */ n) => {
  const v = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return 2 * (v - Math.floor(v)) - 1;
};

/**
 * Points along a straight stretch, moved across it by the wobble: its length over `pitch` pieces, each inner point
 * offset by `amp * rnd(seed + k)`. The ends stay where they were.
 * @param {readonly [number, number]} a
 * @param {readonly [number, number]} b
 * @param {number} seed
 * @param {number} amp
 * @param {number} pitch
 * @returns {Array<[number, number]>}
 */
function wobble([ax, ay], [bx, by], seed, amp, pitch) {
  const dx = bx - ax;
  const dy = by - ay;
  const length = Math.hypot(dx, dy);
  const pieces = Math.max(2, Math.floor(length / pitch));
  const [nx, ny] = length === 0 ? [0, 0] : [-dy / length, dx / length];
  /** @type {Array<[number, number]>} */
  const points = [[ax, ay]];
  for (let k = 1; k < pieces; k += 1) {
    const t = k / pieces;
    const o = rnd(seed + k) * amp;
    points.push([ax + dx * t + nx * o, ay + dy * t + ny * o]);
  }
  points.push([bx, by]);
  return points;
}

/** An SVG path through the given points, its numbers rounded to a tenth. */
function pathOf(/** @type {Array<[number, number]>} */ points) {
  const at = (/** @type {number} */ v) => Math.round(v * 10) / 10;
  return points.map(([x, y], index) => `${index ? "L" : "M"}${at(x)} ${at(y)}`).join(" ");
}

/**
 * One hand-drawn stroke along a polyline, in the prototype's two passes: the first at the full weight, the second
 * thinner and with its own wobble, offset 977 in the seed.
 * @param {ReadonlyArray<readonly [number, number]>} points
 * @param {number} seed
 * @param {{ amp: number, pitch: number, second: number }} hand
 * @returns {Array<{ d: string, share: number }>} the two passes; `share` is the share of the stroke's weight
 */
export function handStroke(points, seed, hand) {
  /** @type {Array<{ d: string, share: number }>} */
  const passes = [];
  for (const [pass, share] of [
    [0, 1],
    [1, hand.second],
  ]) {
    const s = seed + pass * 977;
    /** @type {Array<[number, number]>} */
    const drawn = /** @type {Array<[number, number]>} */ ([[points[0][0], points[0][1]]]);
    for (let k = 1; k < points.length; k += 1) {
      const piece = wobble(points[k - 1], points[k], s + k * 31, hand.amp, hand.pitch);
      drawn.push(...piece.slice(1));
    }
    passes.push({ d: pathOf(drawn), share });
  }
  return passes;
}

/**
 * A hand-drawn rectangle: the prototype's five-point loop, closing past its start, in two passes.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} seed
 * @param {{ amp: number, pitch: number, second: number }} hand
 */
export function handRect(x, y, width, height, seed, hand) {
  /** @type {Array<[number, number]>} */
  const points = [
    [x - 2, y],
    [x + width + 1, y + 1],
    [x + width, y + height + 1],
    [x - 1, y + height],
    [x, y - 2],
  ];
  return handStroke(points, seed, hand);
}

/**
 * Diagonal hatch lines filling a rectangle, at the prototype's spacing and 45 degrees, clipped to the rectangle.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {{ gap: number, hatchWidth: number, hatchOpacity: number }} hand
 * @returns {Array<{ d: string, width: number, opacity: number }>}
 */
export function hatch(x, y, width, height, hand) {
  /** @type {Array<{ d: string, width: number, opacity: number }>} */
  const lines = [];
  const at = (/** @type {number} */ v) => Math.round(v * 10) / 10;
  // A line of slope -1 is x + y = c; it meets the rectangle from the left or bottom edge to the right or top edge.
  for (let c = x + y + hand.gap / 2; c < x + width + y + height; c += hand.gap) {
    const xa = Math.max(x, c - (y + height));
    const xb = Math.min(x + width, c - y);
    if (xb - xa < 1) continue;
    lines.push({
      d: `M${at(xa)} ${at(c - xa)} L${at(xb)} ${at(c - xb)}`,
      width: Math.max(0.8, hand.gap * hand.hatchWidth),
      opacity: hand.hatchOpacity,
    });
  }
  return lines;
}

/**
 * A hand-drawn arrowhead: the two strokes from the tip back to the base corners of the house's arrowhead, each
 * wobbled.
 * @param {readonly [number, number]} tip
 * @param {readonly [number, number]} left
 * @param {readonly [number, number]} right
 * @param {number} seed
 * @param {{ amp: number, pitch: number, second: number }} hand
 */
export function handArrow(tip, left, right, seed, hand) {
  return [...handStroke([tip, left], seed, hand), ...handStroke([tip, right], seed + 53, hand)];
}
