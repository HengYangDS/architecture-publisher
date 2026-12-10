/**
 * The house's type ladder: one geometric scale every medium sets its text from. A size is `anchor · ratio^rung`, and
 * a role is a rung, never a size of its own, so the print edition, the portrait booklet and the figures of both differ only in
 * which rungs their roles take and not in what a step between roles is. A pitch is not chosen either: it is the size
 * times the leading that size asks for, rounded to the page's grid. `src/house.json` states the ratio, the anchor and
 * the leading bands; this module is the only place a rung becomes a size or a size becomes a pitch.
 */

/** @typedef {{ ratio: number, anchor: number, leading: readonly (readonly [number, number])[] }} Ladder */
/** @typedef {Record<string, number>} Rungs */

/**
 * The leading a size asks for, as a share of the size: the first band whose `below` the size is under, and the last
 * band (stated with `below` 0) for any size no band names. Display type is set tighter as it grows; text type holds a
 * leading a reader can follow down a column.
 * @param {Ladder["leading"]} bands
 * @param {number} size
 */
const leadingOf = (bands, size) => {
  const band = bands.find(([below]) => below !== 0 && size < below) ?? bands.at(-1);
  return band ? band[1] : 1.5;
};

/**
 * The size of one rung, rounded to a whole point. A rung may be negative: the steps below the anchor are the fine
 * print, and they are as much part of the scale as the display sizes above it.
 * @param {Ladder} type
 * @param {number} rung
 */
export const sizeOfRung = (type, rung) => Math.round(type.anchor * type.ratio ** rung);

/**
 * The pitch of a size: its size times its leading, to the nearest whole `grid` step, so every line box stands on the
 * page's grid.
 * @param {Ladder} type
 * @param {number} size
 * @param {number} grid
 */
export const pitchOf = (type, size, grid = 1) =>
  grid * Math.round((size * leadingOf(type.leading, size)) / grid);

/**
 * A medium's role table, stated as rungs, resolved to the sizes and pitches its page sets: `{ role: { size, pitch } }`.
 * @param {Ladder} type
 * @param {Rungs} rungs
 * @param {number} grid
 */
export const resolveRungs = (type, rungs, grid = 1) =>
  Object.fromEntries(
    Object.entries(rungs).map(([role, rung]) => {
      const size = sizeOfRung(type, rung);
      return [role, Object.freeze({ size, pitch: pitchOf(type, size, grid) })];
    }),
  );

/**
 * A medium's role table resolved to sizes alone, for a reader that sets its own pitch.
 * @param {Ladder} type
 * @param {Rungs} rungs
 */
export const sizesOfRungs = (type, rungs) =>
  Object.fromEntries(Object.entries(rungs).map(([role, rung]) => [role, sizeOfRung(type, rung)]));
