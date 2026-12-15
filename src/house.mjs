import fs from "node:fs";
import { resolveRungs } from "./type.mjs";

/**
 * The house tokens: the page, the faces, the palettes and the table of lines that the house class sets every page
 * in. `src/house.json` states them; this module is the one place the JavaScript reads that file, and a module that
 * needs a token imports it from here rather than restating its value.
 */

/** The file that states the house tokens, which the overview stages beside the class. */
export const HOUSE_FILE = new URL("./house.json", import.meta.url);

/**
 * A parsed value made read-only throughout, so that no reader can change what another reads.
 * @param {any} value
 */
const frozen = (value) => {
  if (value && typeof value === "object") Object.values(value).forEach(frozen);
  return Object.freeze(value);
};

/**
 * A page style's page with its sheet laid on its frame. A drawing sheet states where it divides in the frame's own
 * divisions (`sheet.cut`): the row the band under the figure starts on, and the columns the relations' schedule and
 * the drawing block start on, counted from zero as the frame numbers them from one. Every edge the sheet draws to
 * follows from those and the frame: the figure's body, from the frame's inner border to the band; the band, from that
 * row to the inner border of the frame's foot; and each cell's side on a column's division. A sheet's lines therefore
 * stand on the frame's divisions, and no coordinate is stated beside them. A page without a cut is its own.
 * @param {any} page a style's page
 * @param {{ width: number, height: number }} size the house's page
 */
const sheetPage = (page, size) => {
  const cut = page?.sheet?.cut;
  if (!cut || !page.frame) return page;
  const { outer, band, columns, rows } = page.frame;
  const inner = outer + band;
  // The frame's divisions as the class draws them: its columns across the inner border, its rows from the inner
  // border down to the page's margin, the foot's band inside the last.
  const across = (size.width - 2 * inner) / columns;
  const down = (size.height - outer - inner) / rows;
  const column = (/** @type {number} */ n) => inner + n * across;
  const top = inner + cut.band * down;
  return {
    ...page,
    body: { top: inner, bottom: top, left: inner, right: size.width - inner },
    sheet: {
      ...page.sheet,
      edges: {
        top,
        bottom: size.height - inner,
        relations: column(cut.relations),
        drawing: column(cut.drawing),
      },
    },
  };
};

/**
 * The house tokens with every role resolved from its rung: the plates' `sizes` as lengths, and the booklet's
 * `book.sizes` as the size and pitch of each role. `src/house.json` states each role as a rung of the type ladder, so
 * a size is chosen once for every medium; this is where a rung becomes the size a page sets. A style's sheet is laid
 * on its frame here too, so every reader of a style finds its edges where the frame puts them.
 * @param {any} house
 */
export const resolvedTokens = (house) =>
  house.type
    ? {
        ...house,
        sizes: house.sizes,
        book: { ...house.book, sizes: resolveRungs(house.type, house.book.sizes, house.book.grid) },
        styles: Object.fromEntries(
          Object.entries(house.styles ?? {}).map(([name, style]) => [
            name,
            style.page ? { ...style, page: sheetPage(style.page, house.page) } : style,
          ]),
        ),
      }
    : house;

/** The house tokens, read and resolved once. */
export const HOUSE = frozen(resolvedTokens(JSON.parse(fs.readFileSync(HOUSE_FILE, "utf8"))));

/**
 * The house tokens as staged for one medium: the supply's file, with its palette, figure colours and dye replaced by
 * the work's resolved palette when it names one, so the class sets every page in the palette the work chose. The
 * plates' page and the portrait booklet both stage their tokens here, so one palette reaches every medium. A
 * passage's paper is one of the figure's colours, so it follows the palette too.
 * @param {Buffer} supplied the house tokens as supplied
 * @param {{ palette: object, figure: object, dye: object, style?: { faces?: object } | null } | null | undefined} tokens
 * @returns {Buffer}
 */
export const stagedTokens = (supplied, tokens) => {
  const house = JSON.parse(supplied.toString("utf8"));
  const { palette, figure, dye, style } = tokens ?? {};
  // A page style sets the faces it names and stands in the staged tokens as `style`, which the class reads.
  const staged = tokens
    ? {
        ...house,
        faces: style ? style.faces : house.faces,
        palette,
        figure,
        dye,
        style: style ?? null,
      }
    : house;
  return Buffer.from(`${JSON.stringify(resolvedTokens(staged), null, 2)}\n`);
};

/**
 * The frame of the page the given tokens state, in points from the page's top left corner: the page's width and
 * height; the body's box, from the margin to the margin across and from the body's top to its bottom down, where the
 * house class sets a plate's figure; and the baselines of the key and of the foot and the rule over the foot. The
 * body's bottom and each line of the foot stand at the distance above the page's bottom edge that the plates state,
 * so on a page of another size they move with that edge. It follows from the page and the plates, so no token
 * states it.
 * @param {{ page: { width: number, height: number, margin: number },
 *   plates: { bodyTop: number, fromBottom: { body: number, key: number, rule: number, foot: number } } }} house
 */
export const frameOf = ({ page, plates }) => {
  const up = (/** @type {number} */ distance) => page.height - distance;
  const body = Object.freeze({
    x: page.margin,
    y: plates.bodyTop,
    width: page.width - 2 * page.margin,
    height: up(plates.fromBottom.body) - plates.bodyTop,
  });
  return Object.freeze({
    width: page.width,
    height: page.height,
    body,
    key: up(plates.fromBottom.key),
    rule: up(plates.fromBottom.rule),
    foot: up(plates.fromBottom.foot),
  });
};

/**
 * The body's box of the page the given tokens state (`frameOf`).
 * @param {Parameters<typeof frameOf>[0]} house
 */
export const bodyOf = (house) => frameOf(house).body;

/** The frame of the house's page. */
export const HOUSE_FRAME = frameOf(HOUSE);

/** The body's box of the house's page. */
export const HOUSE_BODY = HOUSE_FRAME.body;
