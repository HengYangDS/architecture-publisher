/**
 * The carrier pages' rules: the thresholds and the deterministic choices the four repository pages (`仓库 1/4` to
 * `仓库 4/4`) share, as one source for the records, the layout and the tests. No word of any language stands here.
 */

/** The least density at which the part × directory grid may be drawn as a matrix on one page. */
export const MATRIX_DENSITY = 0.2;

/** The least length, in points, a non-zero mark may draw; below it the scale changes or only the number prints. */
export const MIN_MARK_PT = 2;

/** The balance measures of a carrier page's body, the same four the plates' gates measure. */
export const BALANCE = Object.freeze({
  blankRectangle: 0.12,
  blankBandPt: 96,
  hole: 0.4,
  centroid: 0.12,
});

/** The most unit marks a page draws before a value switches to a stacked bar. */
export const UNIT_WALL_MAX = 800;

/** The least share of its capacity a continuation page (not the last) uses. */
export const CONTINUATION_SHARE = 0.5;

/** The fewest rows a continuation page carries unless it is the last. */
export const CONTINUATION_MIN_ROWS = 6;

/** The most releases one day slot holds; more are aggregated into one counted mark. */
export const DAY_SLOT_MAX = 5;

/** When the largest count exceeds this multiple of the median, a linear length scale is not drawn. */
export const SCALE_SPREAD = 10;

/** The most family lanes the history page's 180-point band holds at a lane's 15-point least pitch. */
export const MAX_FAMILY_LANES = 12;

/**
 * Whether the part × directory grid is drawn as a matrix: only when the whole grid fits one page and its density
 * reaches `MATRIX_DENSITY`.
 * @param {{ cells: number, parts: number, directories: number, fitsOnePage: boolean }} shape
 */
export function matrixAllowed({ cells, parts, directories, fitsOnePage }) {
  const grid = parts * directories;
  if (!fitsOnePage || grid <= 0 || cells <= 0) return false;
  return cells / grid >= MATRIX_DENSITY;
}

/** The median of a non-empty list of numbers; the middle value, or the mean of the two middle values. */
export function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** The tick values a declared scale prints under a maximum: even steps at or under `max`. */
function ticksOf(kind, max) {
  if (max <= 0) return [0];
  if (kind === "linear") {
    const raw = max / 5;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = max <= 10 ? 2 : power * (raw <= 2 * power ? 2 : raw <= 5 * power ? 5 : 10);
    const ticks = [];
    for (let value = 0; value <= max; value += step) ticks.push(value);
    return ticks;
  }
  const round = [1, 10, 100, 1000, 10000, 100000].filter((value) => value < max);
  return [0, ...round, max];
}

/**
 * The scale a set of incremental counts is drawn on: linear when the largest is at most `SCALE_SPREAD` times the
 * median, square root otherwise (log1p when the spread passes a hundred), with its ticks.
 * @param {number[]} counts the incremental counts, excluding any cumulative value
 * @returns {{ kind: "linear" | "sqrt" | "log1p", max: number, ticks: number[] }}
 */
export function scaleFor(counts) {
  const max = Math.max(0, ...counts);
  if (max <= 0) return { kind: "linear", max: 0, ticks: [0] };
  const mid = median(counts.filter((value) => value > 0));
  const kind =
    mid > 0 && max > SCALE_SPREAD * 100 * mid
      ? "log1p"
      : mid > 0 && max > SCALE_SPREAD * mid
        ? "sqrt"
        : "linear";
  return { kind, max, ticks: ticksOf(kind, max) };
}

/** The position of `value` on a declared scale, from 0 to 1. */
export function scalePosition({ kind, max }, value) {
  if (max <= 0 || value <= 0) return 0;
  if (kind === "sqrt") return Math.sqrt(value) / Math.sqrt(max);
  if (kind === "log1p") return Math.log1p(value) / Math.log1p(max);
  return value / max;
}

/** A signed byte difference: exact bytes below 1,000, otherwise a signed KB value with one decimal. */
export function signedBytes(bytes) {
  if (bytes === 0) return "0 B";
  const sign = bytes > 0 ? "+" : "−";
  const size = Math.abs(bytes);
  if (size < 1000) return `${sign}${size} B`;
  function kb(value) {
    const n = value / 1000;
    return n < 10 ? n.toFixed(1) : String(Math.round(n));
  }
  return `${sign}${kb(size)} KB`;
}

/** Whether a non-zero value draws a mark at least `MIN_MARK_PT` long on a span of `span` points. */
export function markVisible(share, span) {
  return share > 0 && share * span >= MIN_MARK_PT;
}
