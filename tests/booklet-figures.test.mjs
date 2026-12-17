import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { composeBookletFigures, figureFrame } from "../src/booklet/figures.mjs";
import { HOUSE } from "../src/house.mjs";
import { composePortraitFigure } from "../src/poster/compose/portrait-figure.mjs";
import { planViews } from "../src/plan/views.mjs";
import {
  figureMetrics,
  figureStyles,
  HOUSE_STYLE,
  POSTER,
  linesOf,
} from "../src/poster/tokens.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

/**
 * The booklet's figures: each view is composed for the band the page leaves, in the form its model declares or in
 * rows — not locked to the landscape plate's form (8.3: the adapter passes no `kind`). The record names the form
 * actually drawn. A view no form holds at the band is composed again in a frame enlarged, uniformly, by the house's
 * declared reductions, and the page draws it at the block's width, smaller than composed: no page loses its figure.
 * Every SVG is cropped to its drawing's own box, which the page scales to the block's width. The landscape plates
 * keep their bytes.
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

test("a view the band holds is composed at the band's own measure; the engine refuses a frame too short", async () => {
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
  // The band is the page's own: a view the band holds is composed at it (the committee's decision of 2026-12-09, 1),
  // so the dense view composes at the band's own height and its drawing never stands above the band.
  assert.equal(at(frame.height).refused, undefined, "the band's own height refuses the dense view");
  const figure = figures.get("dense");
  assert.ok(figure, "the dense view has no figure");
  assert.ok(
    figure.height <= frame.height + 0.01,
    `the drawing is ${figure.height} pt tall, above the band's ${frame.height} pt`,
  );
  // The composer itself refuses a frame that cannot hold the view; the driver's enlargement is the page's rule for
  // that case, not the engine's.
  const short = at(Math.round(frame.height / 4));
  assert.equal(typeof short.refused, "string", "a frame a quarter as tall still holds the view");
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
  const { page, sizes, gaps } = HOUSE.book;
  const ppp = HOUSE.plate.pixelsPerPoint;
  // The band is the block across, and the body less the head's tallest form, the question's two lines, the answer's
  // three lines and the three gaps between them (the committee's decision of 2026-12-09, 1).
  assert.equal(frame.width + 2 * page.side, page.width);
  const body = page.height - page.head - page.foot;
  const head = Math.ceil(sizes.title.pitch * 2 + gaps.m + sizes.question.pitch * 2);
  const answer = Math.ceil(sizes.answer.pitch * 3);
  assert.equal(frame.height, body - head - answer - gaps.l - 2 * gaps.m);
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

test("a view no form holds at the band keeps its figure, composed in an enlarged frame and drawn at the block's width", async () => {
  // Nine members and ten relations: rows hold it at neither the band's width nor its height, and the driver composes
  // it again in a frame enlarged, uniformly, by the house's next reduction (the specification, "A view no measure
  // holds keeps its figure"; the holder, 2026-12-05: 「组件多就缩小啊，怎么会放不下？」).
  const crowded = [];
  for (let i = 0; i < DENSE.length; i += 1)
    for (let j = i + 1; j < DENSE.length && crowded.length < 10; j += 1)
      crowded.push({
        id: `c${crowded.length}`,
        from: DENSE[i],
        to: DENSE[j],
        label: `${DENSE[i]} 读取 ${DENSE[j]} 的记录`,
        files: ["src/a.mjs"],
      });
  const model = denseModel({}, { views: [{ id: "dense", members: DENSE }], relations: crowded });
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const frame = figureFrame();
  const scene = { model, typefaces, icons, style: HOUSE_STYLE };
  const pageScene = {
    ...scene,
    style: { ...scene.style, omits: HOUSE.book.figures.omits },
  };
  const dense = views.find((view) => view.id === "dense");
  const at = (/** @type {number} */ width) =>
    composePortraitFigure(pageScene, dense, {
      width,
      height: frame.height,
      kind: "rows",
      stretch: 1,
      details: false,
    });
  // The band's own measure refuses the view...
  assert.equal(
    typeof at(Math.round(frame.width - HOUSE.book.figures.disc.radius)).refused,
    "string",
    "the band's own width holds the crowded view",
  );
  // ...and the driver keeps its figure, composed in a wider frame, for the page to draw at the block's width.
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-reduced-"));
  try {
    const figures = await composeBookletFigures(scene, views, { outDir });
    const figure = figures.get("dense");
    assert.ok(figure, "the crowded view lost its figure");
    assert.ok(
      figure.width > frame.width,
      `the crowded figure is ${figure.width} pt across, not composed in an enlarged frame`,
    );
    assert.deepEqual(
      figure.cards.map((card) => card.id).sort(),
      [...DENSE].sort(),
      "the crowded figure draws a card for each part it holds",
    );
  } finally {
    await fs.rm(outDir, { recursive: true, force: true });
  }
});

test("a page draws the line into its hub heavier, and leaves the strip and the count undrawn", async () => {
  // The plate and the page are two faces of one figure: the page holds the plates' measured facts and its composition
  // decides what it draws, so a mark that takes no room on the page is still drawn (the holder, 2026-12-09:
  // 「纵版只是不画，不画是因为排不下，为什么不算呢」). Only the strip and the count of cited files are left out.
  const model = denseModel({}, { views: [{ id: "dense", members: DENSE }] });
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const view = views.find(({ id }) => id === "dense");
  assert.ok(view, "the dense view is planned");
  const facts = {
    part: () => ({ bytes: 10, files: [{ path: "a.mjs", bytes: 10, band: 0, share: 1 }] }),
    scale: 10,
    date: "2026-12-09",
    spans: [7, 30],
    view: () => ({
      hub: "store",
      cited: () => 3,
      bands: new Set([0]),
    }),
  };
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-hub-"));
  try {
    const scene = { model, typefaces, icons, style: { ...HOUSE_STYLE, facts } };
    const figures = await composeBookletFigures(scene, [view], { outDir });
    const figure = figures.get("dense");
    assert.ok(figure);
    assert.ok(figure.lines.includes("emphasis"), "the page draws the line into its hub");
    assert.ok(!figure.lines.includes("citations"), "the page draws no count of cited files");
    const svg = await fs.readFile(path.join(outDir, "dense.svg"), "utf8");
    const px = (pt) => (pt * HOUSE.plate.pixelsPerPoint).toFixed(1);
    const weight = px(figure.wire.heavy.stroke);
    assert.ok(
      svg.includes(`stroke-width="${weight}"`),
      "a heavy line is stroked at the hub line's weight",
    );
    const plain = px(figure.wire.plain.stroke);
    assert.notEqual(plain, weight, "the plain line and the hub's line differ in weight");
    assert.equal(
      figure.wire.faint.stroke,
      figure.wire.plain.stroke,
      "the implied line keeps the plain line's weight",
    );
    assert.deepEqual(
      figure.wire.faint.dash,
      linesOf(HOUSE_STYLE.lines)
        .implied()
        .split(" ")
        .map((length) => Math.round((Number(length) / HOUSE.plate.pixelsPerPoint) * 10) / 10),
      "the implied line is set in its own short dash",
    );
  } finally {
    await fs.rm(outDir, { recursive: true, force: true });
  }
});

test("a card is never narrower than the house's smallest card, whatever the frame's width", async () => {
  // The card's own width comes from its column and its content: the house keeps a card at least 200 pt wide and at
  // least as wide as its longest line (`narrowest`, placement.mjs), and a frame that cannot hold that sets fewer
  // columns rather than narrower cards. A tall frame is a frame of the same house, not one of its own (the holder,
  // 2026-12-10: 「卡片宽度以及布局，需要有更上位本质且优雅的方案」).
  const { figures } = await figuresOf(null);
  const least = figureMetrics(figureStyles(/** @type {any} */ (POSTER.steps.at(-1)))).card
    .minimumWidth;
  const ppp = HOUSE.plate.pixelsPerPoint;
  for (const [id, figure] of figures) {
    assert.ok(figure, `view ${id} is refused at every measure`);
    for (const card of figure.cards)
      assert.ok(
        Math.round(card.w * ppp) >= least,
        `view ${id}: ${card.id} stands ${Math.round(card.w * ppp)} px wide, under the house's ${least} px`,
      );
  }
});
