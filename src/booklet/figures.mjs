import fs from "node:fs/promises";
import path from "node:path";
import { HOUSE } from "../house.mjs";
import { FIGURES } from "../names.mjs";
import { refuse } from "../refusal.mjs";
import { composePortraitFigure } from "../poster/compose/portrait-figure.mjs";
import { numberCards } from "./numbers.mjs";

/**
 * The booklet's figures: each view's figure composed for the one band its page leaves for a figure, in the form the
 * composition rules read for that band — not locked to the landscape plate's form (the page's own form, 2026-12-04).
 * Written as one SVG with the boxes of its cards, which the class links to the parts' entries. The band is the page's
 * block across and, down, the body less its head, its question, its answer and the three gaps between them, every
 * measure from the house's `book` tokens; the class reads the same figures from the same function, so the frame is
 * computed once and the page only places the drawing (the committee's decision of 2026-12-09, 1 and 2). A view the
 * band refuses is composed in a frame enlarged, uniformly, by the next of the house's declared reductions and drawn
 * at the block's width, smaller than composed, so that no page loses its figure (the specification, "A view no
 * measure holds keeps its figure"; the holder, 2026-12-05: 「组件多就缩小啊，怎么会放不下？」). The landscape plates
 * are not composed here and keep their bytes.
 */

/**
 * The three gaps a view page sets between its bands, read from the house once: the question's gap under the head, and
 * the gap above the answer, which a drawing leaves short of its band.
 */
const PAGE = Object.freeze({
  head: (/** @type {any} */ book) => book.gaps.m,
  underQuestion: (/** @type {any} */ book) => book.gaps.l,
  aboveAnswer: (/** @type {any} */ book) => book.gaps.m,
});

/**
 * The band a view page leaves for its figure, in pt: the block's width, and the body less the head's tallest form, the
 * question's two lines, the answer's three lines and the three gaps between them. The head, the question and the answer
 * are stated once for the whole book rather than measured page by page, so that a figure's top edge stands at the same
 * height on every page whose answer runs as long (the committee's decision of 2026-12-09, 1).
 * @returns {{ width: number, height: number }}
 */
export function figureFrame() {
  const { page, sizes, gaps } = HOUSE.book;
  const body = page.height - page.head - page.foot;
  const head = Math.ceil(sizes.title.pitch * 2 + gaps.m + sizes.question.pitch * 2);
  const answer = Math.ceil(sizes.answer.pitch * 3);
  return {
    width: page.width - 2 * page.side,
    height:
      body - head - answer - PAGE.underQuestion(HOUSE.book) - 2 * PAGE.aboveAnswer(HOUSE.book),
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
const refusedAt = (figure) => figure?.refused !== undefined;

/**
 * Why the composer refused a view, in its own words: the reasons its candidates gave, most frequent first.
 * @param {ReturnType<typeof composePortraitFigure> | null} figure
 * @returns {string}
 */
const describeRefusal = (figure) =>
  figure && refusedAt(figure)
    ? Object.entries(figure.reasons ?? {})
        .sort(([, a], [, b]) => b - a)
        .map(([reason, count]) => `${reason} ×${count}`)
        .join(", ") || figure.refused
    : "no candidate was drawn";

/**
 * A view's figure as the record names it, every measure in pt: its file, its size and its form; its cards, each with
 * its number; the type its cards stand in; the rows of the table of lines it draws; and a relation's line as it draws
 * one, plain, into the hub and lighter. The last three the key reads, so that it draws what the figures draw.
 * @typedef {{ file: string, width: number, height: number, kind: string,
 *   cards: Array<{ id: string, x: number, y: number, w: number, h: number, number: number }>,
 *   type?: { name: number, kind: number }, lines?: string[],
 *   wire?: { plain: { stroke: number, arrow: number, color: string },
 *     heavy: { stroke: number, arrow: number, color: string },
 *     faint: { stroke: number, arrow: number, color: string } } }} BookletFigure
 */

/**
 * Each view's figure, written to `outDir` as `<view id>.svg`, and what the record names it by; null for a view the
 * composer refuses at every measure. Every card carries its number, drawn as a disc centred on its top-left corner.
 * @param {{ model: any, typefaces: any, icons: any, style: any }} scene
 * @param {readonly import("../plan/views.mjs").View[]} views
 * @param {{ outDir: string }} options
 * @returns {Promise<Map<string, BookletFigure | null>>}
 */
export async function composeBookletFigures(scene, views, { outDir }) {
  // The page holds the plates' facts and leaves two of their marks undrawn (`book.figures.omits`): a card's strip of
  // file ages and a relation's count of cited files are read at a plate's scale, and at a page's they stand as specks
  // beside the wire and under the card (the holder, 2026-12-08: 线旁的数字和文件条是噪声). The line into the hub
  // takes no room, so the page draws it as the plate does: the two are faces of one figure, and only their
  // composition decides what each draws (the holder, 2026-12-09: 「纵版只是不画，不画是因为排不下，为什么不算呢」).
  const pageScene = {
    ...scene,
    style: { ...scene.style, omits: HOUSE.book.figures.omits },
  };
  const frame = figureFrame();
  const { disc } = HOUSE.book.figures;
  await fs.mkdir(outDir, { recursive: true });
  const figures = new Map();
  const refused = [];
  for (const view of views) {
    // The page's form: a matrix or a radial figure where the view declares one, and rows otherwise — a page sets its
    // figure as a book sets one, and the matrix is drawn where its model asks for it, not wherever the shape rule
    // would (the holder, 2026-12-05: the matrix is overused). Declared tiers or a spine are the tall frame's rows.
    const kind =
      view.composition === "matrix" || view.composition === "radial" ? view.composition : "rows";
    // The figure fills the block's width and stands inside the band its page leaves (the holder, 2026-12-05:
    // 「图先撑满宽度，高度跟着等比」). The page sets a view in rows unless the view declares another form (the holder,
    // 2026-12-05: the matrix is overused), and a declared form the band refuses gives way to rows. A view no form
    // holds at the band is composed in a frame enlarged, uniformly, by the next of the house's declared reductions,
    // and the page draws it at the block's width, smaller than composed: many parts make the figure smaller, and no
    // page loses its figure (the specification, "A view no measure holds keeps its figure"). The page's smallest
    // printed type guards legibility, so a view even the largest frame refuses stops the build with what it needs
    // (`booklet.typ` and its guard read the same numbers). A narrow drawing is not a refusal: a light view keeps its
    // own column and the page sets it at its own width. The SVG is cropped to the drawing's own box (the composer's
    // `extent`), and the page places that box at its own size.
    const baseWidth = frame.width - disc.radius;
    const band = Math.round(frame.height);
    const candidates = kind === "rows" ? ["rows"] : [kind, "rows"];
    /** @type {Exclude<ReturnType<typeof composePortraitFigure>, { refused: string }> | null} */
    let composed = null;
    /** @type {ReturnType<typeof composePortraitFigure> | null} */
    let refusedEverywhere = null;
    for (const factor of HOUSE.book.figures.reductions) {
      const width = Math.round(baseWidth * factor);
      const height = Math.ceil(band * factor);
      for (const form of candidates) {
        const one = composePortraitFigure(pageScene, view, {
          width,
          height,
          kind: form,
          stretch: 1,
          // A page's card states its name and its kind; its details stand in the parts chapter, where the reader
          // finds them once (the committee's decision of 2026-12-09, 4).
          details: false,
        });
        if (!refusedAt(one)) {
          composed = one;
          break;
        }
        refusedEverywhere = one;
      }
      if (composed !== null) break;
    }
    if (composed === null) {
      refused.push(
        `view ${view.id}: no form fits the band's ${band} pt, even enlarged by the house's largest reduction (${describeRefusal(refusedEverywhere)})`,
      );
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
      type: composed.type,
      lines: composed.lines,
      wire: composed.wire,
    });
  }
  // A view no form draws inside the band is a gap in the book, not a page to fall back on: the build stops and names
  // every view that failed, with what it needs and what the band holds (the committee's decision of 2026-12-09, 5).
  if (refused.length)
    refuse(
      "booklet_view_narrow",
      `The band holds ${Math.round(frame.width)} pt across and ${Math.round(frame.height)} pt down, and ` +
        `${refused.length === 1 ? "a view does not fill it" : `${refused.length} views do not fill it`}: ` +
        `${refused.join("; ")}.`,
    );
  return figures;
}
