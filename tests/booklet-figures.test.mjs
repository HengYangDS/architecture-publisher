import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { composeBookletFigures, figureFrame } from "../src/booklet/figures.mjs";
import { HOUSE } from "../src/house.mjs";
import { composePortraitFigure } from "../src/poster/compose/portrait-figure.mjs";
import { planViews } from "../src/plan/views.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

/**
 * The booklet's figures: each view is composed for the frame the page leaves, in the form the composition rules read
 * for the tall frame — not locked to the landscape plate's form (8.3: the adapter passes no `kind`). The record names
 * the form actually drawn. A view the frame's height refuses is composed again in a raised frame, and every SVG is
 * cropped to its drawing's own box, which the page scales to the block's width. The landscape plates keep their bytes.
 */

const LIGHT = ["cli", "build"];

/**
 * The figures of a work of one dense view and one light view.
 * @param {string | null} named the composition the dense view declares (or null for none)
 */
async function figuresOf(named) {
  const model = denseModel(
    {},
    {
      views: [
        { id: "dense", members: DENSE, ...(named ? { composition: named } : {}) },
        { id: "light", members: LIGHT },
      ],
    },
  );
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-figures-"));
  try {
    const figures = await composeBookletFigures(
      { model, typefaces, icons, style: HOUSE_STYLE },
      views,
      { outDir },
    );
    const written = (await fs.readdir(outDir)).sort();
    const svgs = new Map(
      await Promise.all(
        [...figures.entries()].map(async ([id]) => [
          id,
          await fs.readFile(path.join(outDir, `${id}.svg`), "utf8"),
        ]),
      ),
    );
    return { figures, written, model, views, svgs };
  } finally {
    await fs.rm(outDir, { recursive: true, force: true });
  }
}

test("a view that declares no form is drawn in rows; the record names the form drawn", async () => {
  // The booklet's page sets its figure as a book sets one, so the matrix is drawn only where the model asks for it
  // (the holder, 2026-12-05: the matrix is overused); the landscape carriers keep the rules' own choice.
  const { figures } = await figuresOf(null);
  for (const [id, figure] of figures) {
    assert.ok(figure, `view ${id} is refused at every measure`);
    assert.equal(figure.kind, "rows", `view ${id} is drawn as ${figure.kind}`);
  }
});

test("a view declared as a matrix is drawn as one", async () => {
  const { figures } = await figuresOf("matrix");
  assert.equal(figures.get("dense")?.kind, "matrix");
});

test("a view the frame's height refuses is composed in a frame raised by a declared step", async () => {
  const { figures, model, views } = await figuresOf(null);
  const frame = figureFrame();
  const scene = { model, typefaces, icons, style: HOUSE_STYLE };
  const dense = views.find((view) => view.id === "dense");
  const at = (/** @type {number} */ height) =>
    composePortraitFigure(scene, dense, {
      width: Math.round(frame.width - HOUSE.book.figures.disc.radius),
      height,
      kind: "rows",
      stretch: 1,
    });
  // The dense view's drawing stands taller than the frame the page leaves, so the composer refused it at the frame's
  // own height and the figure was composed again in a raised one: the record keeps the drawing's box, not the frame.
  assert.notEqual(
    at(frame.height).refused,
    undefined,
    "the frame's own height already holds the view, so the raised frame is not tried",
  );
  const figure = figures.get("dense");
  assert.ok(figure, "the raised frame refuses the view too");
  assert.ok(
    figure.height > frame.height,
    `the drawing is ${figure.height} pt tall, not taller than the frame's ${frame.height} pt`,
  );
});

test("each card carries its number's disc, one a card, in the figure's reading order", async () => {
  const { figures, svgs, model } = await figuresOf(null);
  for (const view of model.views) {
    const figure = figures.get(view.id);
    assert.ok(figure, `view ${view.id} has no figure`);
    const svg = svgs.get(view.id);
    // The numbers are one series in the reading order: 1 to n, each on a disc at its card's top-left corner.
    const ordered = [...figure.cards].sort((a, b) => a.y - b.y || a.x - b.x);
    assert.deepEqual(
      ordered.map((card) => card.number),
      Array.from({ length: ordered.length }, (_, at) => at + 1),
      `view ${view.id} numbers its cards out of reading order`,
    );
    assert.ok(
      figure.cards.every((card) => card.number >= 1),
      `view ${view.id} has a card without a number`,
    );
    // Each disc's centre stands on its card's top-left corner, and the whole disc inside the figure's box.
    const { radius } = HOUSE.book.figures.disc;
    const ppp = HOUSE.plate.pixelsPerPoint;
    const box = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/u);
    assert.ok(box, `view ${view.id} has no view box`);
    const [left, top] = [Number(box[1]) / ppp, Number(box[2]) / ppp];
    const centres = [
      ...svg.matchAll(/<circle[^>]*class="disc" cx="([-\d.]+)" cy="([-\d.]+)"/gu),
    ].map((m) => [Number(m[1]) / ppp - left, Number(m[2]) / ppp - top]);
    for (const card of figure.cards)
      assert.ok(
        centres.some(([x, y]) => Math.abs(x - card.x) < 0.1 && Math.abs(y - card.y) < 0.1),
        `view ${view.id}: no disc is centred on the corner of ${card.id} at ${card.x}, ${card.y}`,
      );
    for (const [x, y] of centres)
      assert.ok(
        x - radius >= -0.1 && y - radius >= -0.1,
        `view ${view.id}: a disc at ${x}, ${y} is cut by the figure's edge`,
      );
    // The SVG draws one disc a card: as many discs as cards, each with its number's text.
    const discs = [...svg.matchAll(/<circle[^>]*class="disc"/gu)].length;
    assert.equal(
      discs,
      figure.cards.length,
      `view ${view.id} draws ${discs} discs for ${figure.cards.length} cards`,
    );
  }
});

test("each figure's box is the drawing's own, cut to it and never wider than the block", async () => {
  const { figures, written, model, svgs } = await figuresOf(null);
  const frame = figureFrame();
  const { page, split } = HOUSE.book;
  const ppp = HOUSE.plate.pixelsPerPoint;
  // The frame is the block across, and the room above the split less the space under it.
  assert.equal(frame.width + 2 * page.side, page.width);
  assert.equal(
    frame.height + split.space,
    Math.floor((page.height - page.head - page.foot - split.gap) / 2),
  );
  assert.deepEqual(written, ["dense.svg", "light.svg"]);
  for (const view of model.views) {
    const figure = figures.get(view.id);
    assert.ok(figure, `view ${view.id} has no figure`);
    assert.equal(figure.file, `figures/${view.id}.svg`);
    // The drawing is never wider than the block: it is composed at the block less the disc's radius, and the box
    // grows only by the room a disc reaches past the drawing's left edge.
    assert.ok(
      figure.width > 0 && figure.width <= frame.width + 0.01,
      `view ${view.id} is ${figure.width} pt across, wider than the block's ${frame.width} pt`,
    );
    // The SVG's box is the recorded box — the drawing plus its discs' room — in the file's own pixels.
    const box = svgs.get(view.id).match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/u);
    assert.ok(box, `view ${view.id} has no view box`);
    assert.ok(
      Math.abs(Number(box[3]) / ppp - figure.width) < 0.1,
      `view ${view.id}'s box is ${Number(box[3]) / ppp} pt across, the record ${figure.width} pt`,
    );
    assert.ok(
      Math.abs(Number(box[4]) / ppp - figure.height) < 0.1,
      `view ${view.id}'s box is ${Number(box[4]) / ppp} pt tall, the record ${figure.height} pt`,
    );
    assert.deepEqual(
      figure.cards.map((card) => card.id).sort(),
      [...view.members].sort(),
      `view ${view.id} draws a card for each part it holds, and for no other`,
    );
    for (const card of figure.cards) {
      assert.ok(
        card.x >= 0 &&
          card.y >= 0 &&
          card.x + card.w <= figure.width + 1 &&
          card.y + card.h <= figure.height + 1,
        `the card of ${card.id} in view ${view.id} stands outside the figure`,
      );
    }
  }
});

test("a dense view's drawing fills most of the block's width; a light view's stays narrow, and neither is reduced", async () => {
  const { figures } = await figuresOf(null);
  const frame = figureFrame();
  // The frame is the block wide, so a view of nine parts lays its rows out across most of it; a view of two parts
  // keeps the composer's own column, which the page scales up to the block rather than the figure being stretched.
  const dense = figures.get("dense");
  assert.ok(dense, "the dense view has no figure");
  assert.ok(
    dense.width >= frame.width * 0.8,
    `the dense view is drawn ${dense.width} pt across, short of ${frame.width * 0.8} pt`,
  );
  const light = figures.get("light");
  assert.ok(light, "the light view has no figure");
  assert.ok(
    light.width < frame.width / 2,
    `the light view is drawn ${light.width} pt across, not a narrow column`,
  );
  assert.ok(
    light.height < frame.height,
    `the light view is ${light.height} pt tall, not short of its ${frame.height} pt frame`,
  );
  // The file is the figure's own size: the class reads it whole, with no reduction applied.
  for (const figure of figures.values()) assert.ok(figure && !("reduction" in figure));
});
