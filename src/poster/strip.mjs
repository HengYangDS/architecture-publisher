import { measureWordsOf } from "../locale.mjs";
import { darkness } from "./balance.mjs";
import { POSTER, colorsOf, figureMetrics, figureStyles, fixed, linesOf } from "./tokens.mjs";

/**
 * The strip of a part: the files it owns at the pin, drawn as one region of its card, so a plate shows what the
 * model claims as well as how its parts relate. A strip's length is its part's bytes on one scale for the whole
 * plates, and every strip is equally thick, so size is read from length alone; each file is one segment of it, as
 * long as its share of the part's bytes and dyed by how recently it changed. A part has a strip where the build
 * read a checkout at the pin and the part owns files there; a part that owns none has none, and a build without a
 * checkout draws no strip at all. Where the plates draw strips, a relation's line carries the number of files it
 * cites and the lines into a view's hub are heavier. Every size, share, age band, count and hub is read from the
 * layer of measured facts the style carries; this module binds a fact to a length, a dye or a word and measures
 * none.
 *
 * @typedef {{ palette: { paper: string, ink: string, green: string, mid: string, soft: string,
 *     rule: string, ochre: string },
 *   figure: { card: string, cardStroke: string, outside: string, outsideStroke: string,
 *     outsideMark: string, boundary: string, retired: string, shadow: string },
 *   dye: { newest: string, newer: string, older: string, oldest: string },
 *   style?: { name: string, faces?: Record<string, any>, page?: any, figure?: any } | null }} Tokens
 * @typedef {{ bytes: number,
 *   files: ReadonlyArray<{ path: string, bytes: number, band: number, share: number }> }} Part
 *   A part as the layer holds it for a strip: its bytes and its files in path order, each with its bytes, its age
 *   band and its share of the part.
 * @typedef {{ hub: string | null, cited: (relation: { id: string }) => number | undefined,
 *   bands: ReadonlySet<number> }} ViewFacts
 *   A view's facts: its hub, the number of files each of its relations cites, and the age bands its parts hold.
 * @typedef {{ part: (component: { id: string, group?: boolean }) => Part | null, owned: (id: string) => readonly string[],
 *   scale: number | null, date: string | null, spans: readonly number[], view: (view: any) => ViewFacts }} Facts
 *   The plates' measured facts as a plate reads them: each part, the bytes of the largest part, which is the
 *   scale of every strip, the pin's date, the two spans of the age bands, and each view's facts.
 * @typedef {{ tokens: Tokens, facts?: Facts, longest?: number, lines?: { rows: Record<string, any> },
 *   omits?: readonly Mark[], head?: (typefaces: any, model: any, view: any) => string[] | null }} Style
 *   The style every plate of the plates are drawn in: its tokens and the plates' measured facts. `omits` names the
 *   marks the style's form leaves undrawn for its composition, though its facts hold them. `lines` is a
 *   table of lines to draw with in place of the house's own. `head` gives the lines a view's summary takes in its
 *   plate's head where the page has one (`src/plates/head.mjs`), or null where the head cannot hold it; a style
 *   without it plans a plate with no head to hold a summary.
 * @typedef {{ part: Part, length: number, thickness: number }} Strip
 *   A part's strip as its card draws it: the part, and the strip's length and thickness in px.
 */

/**
 * A strip's measures in plate px, which the plates set at one size on every
 * page, so one px of strip is one share of bytes on every plate. A part that
 * owns any bytes is at least 2 px, so it never vanishes. Every strip is 12 px
 * thick, whatever its size or type step.
 */
const STRIP = Object.freeze({ shortest: 2, thickness: 12 });

/**
 * The lengths, in px, the plates may draw their largest part at, longest first: a strip is never shortened to fit
 * its column, so the plates whose views cannot hold their strips, or lose their notes to them, draw them all shorter,
 * on one scale still (`withStripLength`).
 *
 * A strip stands within its card's padding, so a card is wider than its strip by twice the padding, 32 px at the
 * two densest type steps. Bare strips ran 360 px, and a row of six columns, 328 and 321 px at those steps, held
 * any strip as long as a column. 320 px is the longest length on the 8 px grid at which the same strip, on the
 * shorter scale and inside its card, still stands in that column; 208 px keeps the ratio for the shorter scale,
 * which was 240 px. 264 px, midway between the two on the 8 px grid, holds what the two skip: the Chinese overview
 * of the Architecture Publisher work loses its notes at 320 px and down to 272 px, keeps them at 264 px and below,
 * and cannot be laid out at 208 px.
 */
export const STRIP_LENGTHS = Object.freeze([320, 264, 208]);

/**
 * The paper between two files of a strip, in px. A file narrower than it would
 * be a seam, not a thread, so it merges into a neighbour of its band.
 */
const SEAM = 1;

/**
 * The plates' measured facts where its parts have strips: a checkout was read at the pin and a part owns a file
 * there. Otherwise none, and no plate draws a strip, a count of cited files or a heavier line.
 * @param {Style} style
 * @returns {Facts | null}
 */
export function measuredOf(style) {
  const { facts } = style;
  return facts && typeof facts.scale === "number" ? facts : null;
}

/**
 * Whether the key draws the measured facts' bands: a form may withhold strips (`figure.strip: false`), as a drawing
 * sheet's cards carry the name and the kind alone. `factsFor` withholds the same strips from the card drawing, so the
 * key never names a mark its plate does not draw.
 * @param {Style} style
 */
const drawStrips = (style) => style?.tokens?.style?.figure?.strip !== false;

/**
 * @typedef {"strip" | "citations" | "emphasis"} Mark
 *   A mark drawn from the measured facts: a part's strip, a relation's count of cited files, a line into the hub.
 */

/**
 * The measured facts a mark is drawn from: the plates' facts, as `measuredOf` gives them, unless the style's form
 * leaves the mark undrawn. A form leaves a mark undrawn for its composition, never by dropping the fact: the
 * landscape plate and the portrait page are two faces of one figure, and what each draws, and where, is decided by
 * its composition (the holder, 2026-12-09: 「横版和纵版本质上是一个东西的一体两面，只是因为构图排版，为了美观，
 * 才决定哪些画还是不画，以及摆在哪里吧」). A style declares what it withholds once: `omits` names the marks it
 * withholds by ruling, and its figure look's `strip` and `count` withhold the strips and the citation counts.
 * @param {Style} style
 * @param {Mark} mark
 * @returns {Facts | null}
 */
export function factsFor(style, mark) {
  if (style.omits?.includes(mark)) return null;
  const look = style.tokens?.style?.figure ?? null;
  if (mark === "strip" && look?.strip === false) return null;
  if (mark === "citations" && look?.count === false) return null;
  return measuredOf(style);
}

/**
 * How long the plates draw its largest part, in px: the length the build chose, or the longest it may.
 * @param {Style} style
 */
export const longestOf = (style) => style.longest ?? STRIP_LENGTHS[0];

/**
 * Plan and compose the plates at the strip length that lays out every view and leaves the fewest plates without their
 * notes, the longest of those that tie: `lost` counts the plates whose notes a view lost to the strips' width, which
 * a shorter strip may mend. The lengths are tried longest first, so one at which no plate loses its notes ends the
 * search. Only where no length lays out every view is the last refusal passed on: a layout of every view is never
 * given up for a shorter length that lays out none, since a view laid out at one length need not lay out at a shorter
 * one. A plan starts the build's page for its views, so the result taken is always the last plan's; where the length
 * taken was not the last planned, it is planned again. The plates that draw no strip are planned once.
 * @template T
 * @param {Style} style
 * @param {(style: Style) => Promise<T>} plan
 * @param {(result: T) => number} [lost] how many plates of a result lost their notes
 * @returns {Promise<T>}
 */
export async function withStripLength(style, plan, lost = () => 0) {
  if (!factsFor(style, "strip")) return plan(style);
  /** @type {{ longest: number, result: T, lost: number, call: number } | null} */
  let best = null;
  let calls = 0;
  /** @type {unknown} */
  let refusal;
  for (const longest of STRIP_LENGTHS) {
    calls += 1;
    let result;
    try {
      result = await plan({ ...style, longest });
    } catch (error) {
      if (/** @type {any} */ (error)?.code !== "plate_unfittable") throw error;
      refusal = error;
      continue;
    }
    const count = lost(result);
    if (count === 0) return result;
    if (!best || count < best.lost) best = { longest, result, lost: count, call: calls };
  }
  if (!best) throw refusal;
  return best.call === calls ? best.result : plan({ ...style, longest: best.longest });
}

/**
 * A part's strip in the plates' style: as long as its part's bytes on the plates' scale, at least the shortest
 * strip; or none for a part that owns no files, and for every part of the plates that draws no strip.
 * @param {Style} style
 * @param {{ id: string, group?: boolean }} component
 * @returns {Strip | null}
 */
export function stripOf(style, component) {
  const facts = factsFor(style, "strip");
  const part = facts?.part(component);
  if (!facts || !part?.files.length) return null;
  const scale = /** @type {number} */ (facts.scale);
  return {
    part,
    length: Math.max(STRIP.shortest, (longestOf(style) * part.bytes) / scale),
    thickness: STRIP.thickness,
  };
}

/**
 * A part's strip across its length: one segment per file in path order, as
 * wide as its share of the part, in its band. A file narrower than a seam
 * merges into a neighbour of its band.
 * @param {Part} part
 * @param {number} length
 */
function segmentsOf(part, length) {
  /** @type {Array<{ band: number, width: number }>} */
  const segments = [];
  for (const file of part.files) {
    const width = length * file.share;
    const last = segments.at(-1);
    if (last && last.band === file.band && (width < SEAM || last.width < SEAM)) last.width += width;
    else segments.push({ band: file.band, width });
  }
  return segments;
}

/** A part's size as its caption gives it, in kilobytes of 1000 bytes. */
export const kilobytes = (bytes) =>
  bytes > 0 && bytes < 500 ? "< 1 KB" : `${Math.round(bytes / 1000)} KB`;

/**
 * The key's sample strip: the largest round size, 1, 2 or 5 times a power of
 * ten bytes, no more than half the plates' scale, so the sample is a strip
 * a reader can hold against any part's and read in round numbers.
 * @param {number} scale
 */
function sampleOf(scale) {
  let bytes = 1;
  for (let power = 1; power <= scale / 2; power *= 10)
    for (const step of [1, 2, 5]) if (step * power <= scale / 2) bytes = step * power;
  return { bytes, size: bytes < 1000 ? `${bytes} B` : `${bytes / 1000} KB` };
}

/**
 * Draw a part's strip from its left end: its segments, each mass as dark as its dye.
 * @param {{ x: number, y: number, strip: Strip, colors: ReturnType<typeof colorsOf> }} at
 * @param {{ shapes: string[], rects: any[] }} draw
 */
export function drawSegments({ x, y, strip, colors: C }, draw) {
  const segments = segmentsOf(strip.part, strip.length);
  let offset = 0;
  for (const [index, { band, width: share }] of segments.entries()) {
    // Each file leaves a seam of paper before the next; a file too narrow to
    // give one up keeps its whole width, so it is never lost in the seam.
    const drawn = index < segments.length - 1 && share >= 2 * SEAM ? share - SEAM : share;
    const color = C.dye[band];
    draw.shapes.push(
      `<rect x="${fixed(x + offset)}" y="${fixed(y)}" width="${fixed(drawn)}" height="${fixed(strip.thickness)}" fill="${color}"/>`,
    );
    draw.rects.push({
      x: x + offset,
      y,
      width: drawn,
      height: strip.thickness,
      kind: "mass",
      weight: darkness(color, C.paper),
    });
    offset += share;
  }
}

/** The arrowhead of the key's sample line: the one a plate draws at every type step but its largest. */
export const KEY_ARROW = figureMetrics(figureStyles(POSTER.steps[0])).wire.arrow;

/**
 * The key's sample of a line the figure tells apart from a plain relation's, as it draws one (`lineLook`): the shape
 * the table of lines names for its row, at its weight and with its arrowhead, named by `label`. The heavy line stands
 * in the hub's colour, the style's hub role or the oldest dye where it names none; a relation other relations already
 * lead to, in a relation's colour and its own short dash.
 * @param {Style} style
 * @param {"emphasis" | "implied"} row
 * @param {string} label
 */
export function keyLine(style, row, label) {
  const lines = linesOf(style.lines);
  const colors = colorsOf(style.tokens);
  const heavy = row === "emphasis";
  return {
    shape: /** @type {string} */ (lines.key(row)),
    color: heavy ? colors.hub : colors.line,
    weight: lines.stroke(heavy),
    ...(heavy ? {} : { dash: lines.implied() }),
    arrow: fixed(KEY_ARROW * lines.arrow(heavy)),
    label,
  };
}

/**
 * The key's entries for what the plates' strips and lines show on one plate, only for what it shows, each mark a
 * sample drawn as the plate draws it: the age bands its strips hold, each named by its days before the commit, and
 * the date of the commit they are counted back from; a strip of a round size on the plates' scale, when a part
 * owns files; a count, when the figure sets one; and a line into the hub, as heavy as the figure draws one and
 * with its arrowhead, when the figure draws one. A row of the table of lines is keyed by the shape the table names
 * for them. The plates that draw no strip have none of these.
 * @param {any} model
 * @param {{ components: any[], relations: any[] }} view
 * @param {Style} style
 * @param {readonly string[]} drawn the rows of the table of lines the figure draws
 * @returns {Array<{ shape: string, label: string, [field: string]: unknown }>}
 */
export function stripKey(model, view, style, drawn) {
  const facts = measuredOf(style);
  if (!facts) return [];
  // Each entry takes its words by the property of the fact it speaks of.
  const measures = measureWordsOf(model.locale);
  const C = colorsOf(style.tokens);
  const seen = facts.view(view);
  // Only the bands a strip would carry count: a form that withholds strips shows none of them, as its cards do not.
  const shown = drawStrips(style) ? seen.bands : new Set();
  // A band is named by its days before the commit, never by a calendar word
  // such as "this week", which would read from the day the plate is read.
  const spans = facts.spans.map((span) => Math.round(span / 86400));
  const bands = measures["file-age-band"];
  // Every band after the newest and before the oldest is named by both its bounds, so no reader takes one to hold a
  // neighbour's files.
  const names = [bands.newest(spans[0])];
  for (const [index, from] of spans.slice(0, -1).entries()) {
    const day = spans[index + 1];
    if (day !== undefined) names.push(bands.middle(from, day));
  }
  const last = spans.at(-1);
  if (last !== undefined) names.push(bands.oldest(last));
  // The pin's date leads the bands it dates, so that the bands' own words are a bound and a unit and no more.
  /** @type {Array<{ shape: string, label: string, [field: string]: unknown }>} */
  const key =
    shown.size && facts.date
      ? [
          {
            shape: "reference",
            date: facts.date,
            // On a page the foot states the commit and its date; the key there says only what the bands count from.
            label: measures["pin-date"](facts.date),
            undated: measures["pin-date"](null),
          },
        ]
      : [];
  for (const band of names.keys())
    if (shown.has(band)) key.push({ shape: "band", band, color: C.dye[band], label: names[band] });
  if (shown.size) {
    const scale = /** @type {number} */ (facts.scale);
    const { bytes, size } = sampleOf(scale);
    key.push({
      shape: "length",
      bytes,
      length: fixed((longestOf(style) * bytes) / scale),
      thickness: STRIP.thickness,
      color: C.dye[0],
      label: measures["owned-bytes"](size),
    });
  }
  const lines = linesOf(style.lines);
  const keyed = (row) => (drawn.includes(row) ? lines.key(row) : null);
  const count = keyed("citations");
  if (count)
    key.push({
      shape: count,
      count: 3,
      size: POSTER.floor,
      color: C.line,
      label: measures["cited-files"],
    });
  if (keyed("emphasis")) {
    const { label } = view.components.find(({ id }) => id === seen.hub);
    key.push(keyLine(style, "emphasis", measures.hub(label)));
  }
  return key;
}
