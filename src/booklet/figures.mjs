import fs from "node:fs/promises";
import path from "node:path";
import { HOUSE } from "../house.mjs";
import { FIGURES } from "../names.mjs";
import { composePortraitFigure } from "../poster/compose/portrait-figure.mjs";

/**
 * The booklet's figures: each view's figure composed for the tall frame its page leaves, written as one SVG with the
 * boxes of its cards, which the class links to the parts' entries. The frame is the page's block across and, down, the
 * top half of the body less the gap and the space under the figure, every measure from the house's `book` tokens. A
 * view the frame cannot hold is composed again for the frame enlarged by the next of `book.figures.reductions` and set
 * reduced by it, uniformly, so the page keeps its split; the figure is then composed once more in a frame of exactly
 * its drawn height, so the SVG is its content and no more. A view is drawn in the form its landscape plate has, and a
 * view the landscape draws in tiers is drawn in rows here, never as the frame's matrix: the landscape's figure forms are
 * kept (ASKS 143, 146). The landscape plates are not composed here and keep their bytes.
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
 * Each view's figure, written to `outDir` as `<view id>.svg`, and what the record names it by; null for a view the
 * composer refuses at every reduction.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {readonly import("../plan/views.mjs").View[]} views
 * @param {{ outDir: string, landscape: ReadonlyMap<string, string> }} options `landscape` names the composition each
 *   view's landscape plate is drawn in
 * @returns {Promise<Map<string, { file: string, width: number, height: number, reduction: number, kind: string,
 *   cards: Array<{ id: string, x: number, y: number, w: number, h: number }> } | null>>}
 */
export async function composeBookletFigures(scene, views, { outDir, landscape }) {
  const frame = figureFrame();
  await fs.mkdir(outDir, { recursive: true });
  const figures = new Map();
  for (const view of views) {
    const drawn = landscape.get(view.id);
    const kind = drawn === "tiers" ? "rows" : drawn;
    const attempt = (/** @type {number} */ factor, height = frame.height * factor) =>
      composePortraitFigure(scene, view, {
        width: Math.round(frame.width * factor),
        height: Math.round(height),
        kind,
        stretch: 1,
      });
    /** @type {{ record: any, factor: number } | null} */
    let found = null;
    for (const factor of HOUSE.book.figures.reductions) {
      const record = attempt(factor);
      if (!record.refused) {
        found = { record, factor };
        break;
      }
    }
    if (!found) {
      figures.set(view.id, null);
      continue;
    }
    const { record: first, factor } = found;
    const last = attempt(factor, Math.ceil(first.natural.height));
    const { svg, width, height, kind: form, cards } = last.refused ? first : last;
    await fs.writeFile(path.join(outDir, `${view.id}.svg`), svg);
    figures.set(view.id, {
      file: `${FIGURES}/${view.id}.svg`,
      width,
      height,
      reduction: factor,
      kind: form,
      cards,
    });
  }
  return figures;
}
