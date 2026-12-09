import fs from "node:fs/promises";
import path from "node:path";
import { HOUSE } from "../house.mjs";
import { FIGURES } from "../names.mjs";
import { composePortraitFigure } from "../poster/compose/portrait-figure.mjs";
import { numberCards } from "./numbers.mjs";

/**
 * The booklet's figures: each view's figure composed for the tall frame its page leaves, in the form the composition
 * rules read for the tall frame — not locked to the landscape plate's form (the page's own form, 2026-12-04). Written
 * as one SVG with the boxes of its cards, which the class links to the parts' entries. The frame is the page's block
 * across and, down, the top half of the body less the gap and the space under the figure, every measure from the
 * house's `book` tokens. The measure follows the view's volume: the widest whose drawing fills the band is taken
 * (a dense view fills it at the block's full width), the block's full width when none does, so a light view is never
 * set adrift wider than its drawing; the figure is then composed once more in a frame of exactly its drawn height, so
 * the SVG is its content and no more, and stands at that height — never enlarged. The landscape plates are not
 * composed here and keep their bytes.
 */

/**
 * The frame a figure is composed for, in pt: the block's width, and the room above the split less the space under it.
 * @returns {{ width: number, height: number }}
 */
export function figureFrame() {
  const { page, split } = HOUSE.book;
  const body = page.height - page.head - page.foot;
  return {
    width: page.width - 2 * page.side,
    height: Math.floor((body - split.gap) / 2) - split.space,
  };
}

/**
 * A card's number's disc, drawn on the figure's SVG: a filled circle with its number in the paper's colour, its
 * centre on the card's top-left corner (the holder, 2026-12-05: 「圆心对准左上角」), one size on every card of every
 * figure (`book.figures.disc`, in pt). The disc stands half outside its card, so it covers neither the card's kind
 * strip nor its name.
 * @param {{ x: number, y: number, w: number, h: number, number: number }} card in pt, as the composer reports it
 * @returns {string} the SVG of the disc, in the figure's px
 */
function discOf(card) {
  const ppp = HOUSE.plate.pixelsPerPoint;
  const { radius, size } = HOUSE.book.figures.disc;
  const r = radius * ppp;
  const x = card.x * ppp;
  const y = card.y * ppp;
  const { ink, paper } = HOUSE.palette;
  return (
    `<circle class="disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${ink}"/>` +
    `<text class="disc" x="${x.toFixed(1)}" y="${(y + size * ppp * 0.35).toFixed(1)}" text-anchor="middle" ` +
    `font-family="'${HOUSE.faces.sans}', sans-serif" font-size="${(size * ppp).toFixed(1)}" fill="${paper}">` +
    `${card.number}</text>`
  );
}

/**
 * Whether the composer refused the view at the frame it was asked for: a refusal carries `refused`, a composed figure
 * does not, and only this predicate narrows the union (a plain `!== undefined` does not, since the property is not a
 * literal discriminant).
 * @param {ReturnType<typeof composePortraitFigure>} figure
 * @returns {figure is Extract<ReturnType<typeof composePortraitFigure>, { refused: string }>}
 */
const refusedAt = (figure) => figure.refused !== undefined;

/**
 * Each view's figure, written to `outDir` as `<view id>.svg`, and what the record names it by; null for a view the
 * composer refuses at every measure. Every card carries its number, drawn as a disc centred on its top-left corner.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {readonly import("../plan/views.mjs").View[]} views
 * @param {{ outDir: string }} options
 * @returns {Promise<Map<string, { file: string, width: number, height: number, kind: string,
 *   cards: Array<{ id: string, x: number, y: number, w: number, h: number, number: number }> } | null>>}
 */
export async function composeBookletFigures(scene, views, { outDir }) {
  // A page draws no measured facts: a card's strip of file ages and a relation's count of cited files are read at a
  // plate's scale, and at a page's they stand as specks beside the wire and under the card (the holder, 2026-12-08:
  // 线旁的数字和文件条是噪声).
  const pageScene = { ...scene, style: { ...scene.style, facts: undefined } };
  const frame = figureFrame();
  const { enlarge, disc } = HOUSE.book.figures;
  await fs.mkdir(outDir, { recursive: true });
  const figures = new Map();
  for (const view of views) {
    // The page's form: a matrix or a radial figure where the view declares one, and rows otherwise — a page sets its
    // figure as a book sets one, and the matrix is drawn where its model asks for it, not wherever the shape rule
    // would (the holder, 2026-12-05: the matrix is overused). Declared tiers or a spine are the tall frame's rows.
    const kind =
      view.composition === "matrix" || view.composition === "radial" ? view.composition : "rows";
    // The figure fills the block's width and stands as tall as its own composition asks (the holder, 2026-12-05:
    // 「图先撑满宽度，高度跟着等比」). A frame too short makes the engine refuse the view or stack a narrow column
    // that leaves most of the block empty, so the frame is raised until the view is composed; the SVG is then cropped
    // to the drawing's own box (the composer's `extent`), and the page scales that box to the block's width.
    const composeWidth = Math.round(frame.width - disc.radius);
    const factors = [1, ...(enlarge ?? [])];
    let composed = composePortraitFigure(pageScene, view, {
      width: composeWidth,
      height: Math.round(frame.height * factors[0]),
      kind,
      stretch: 1,
    });
    for (const factor of factors.slice(1)) {
      if (!refusedAt(composed)) break;
      composed = composePortraitFigure(pageScene, view, {
        width: composeWidth,
        height: Math.round(frame.height * factor),
        kind,
        stretch: 1,
      });
    }
    if (refusedAt(composed)) {
      figures.set(view.id, null);
      continue;
    }
    const drawn = composed.extent;
    const numbers = numberCards(composed.cards);
    // A card at the drawing's left or top edge would have its disc cut by the cropped box: the box grows by what the
    // disc reaches past it, and the cards move with the box.
    const room = {
      left: Math.max(0, disc.radius + drawn.x - Math.min(...composed.cards.map((card) => card.x))),
      top: Math.max(0, disc.radius + drawn.y - Math.min(...composed.cards.map((card) => card.y))),
    };
    const cards = composed.cards.map((card) => ({
      ...card,
      x: card.x - drawn.x + room.left,
      y: card.y - drawn.y + room.top,
      number: numbers.get(card.id),
    }));
    const width = drawn.width + room.left;
    const height = drawn.height + room.top;
    const ppp = HOUSE.plate.pixelsPerPoint;
    const box = (/** @type {number} */ pt) => (pt * ppp).toFixed(1);
    const grown = composed.svg.replace(
      /<svg ([^>]*?)width="[^"]*" height="[^"]*" viewBox="[^"]*"/u,
      `<svg $1width="${width.toFixed(2)}pt" height="${height.toFixed(2)}pt" ` +
        `viewBox="${box(drawn.x - room.left)} ${box(drawn.y - room.top)} ${box(width)} ${box(height)}"`,
    );
    // The discs are drawn in the drawing's own coordinates, which the cropped box keeps.
    const discs = composed.cards.map((card) =>
      discOf({ ...card, number: numbers.get(card.id) ?? 0 }),
    );
    const svg = grown.replace(/<\/svg>\s*$/u, `${discs.join("\n")}\n</svg>\n`);
    await fs.writeFile(path.join(outDir, `${view.id}.svg`), svg);
    figures.set(view.id, {
      file: `${FIGURES}/${view.id}.svg`,
      width,
      height,
      kind: composed.kind,
      cards,
    });
  }
  return figures;
}
