import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { composeBookletFigures, figureFrame } from "../src/booklet/figures.mjs";
import { HOUSE } from "../src/house.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { composePlates } from "../src/poster/compose/plates.mjs";
import { HOUSE_STYLE } from "../src/poster/tokens.mjs";
import { DENSE, denseModel } from "./fixtures/matrix.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

/**
 * The booklet's figures: each view is composed for the frame the page leaves, in the form its landscape plate has, a
 * view the landscape draws in tiers is drawn in rows and never as the frame's matrix (ASKS 143, 146), and each figure
 * is written whole with the boxes of the cards the class links.
 */

const LIGHT = ["cli", "build"];

/**
 * The figures of a work of one dense view and one light view. `named` is the composition the dense view names, and
 * `override` replaces the form the landscape plate of a view is drawn in, by view id, so that the form the adapter is
 * given does not depend on which rule the landscape's composer happens to apply to the sample.
 * @param {string | null} named
 * @param {Record<string, string>} [override]
 */
async function figuresOf(named, override = {}) {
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
  const plates = composePlates(model, views, typefaces, icons);
  const landscape = new Map(
    plates.map((plate) => [
      plate.views[0],
      override[plate.views[0]] ?? plate.composition?.kind ?? "tiers",
    ]),
  );
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-figures-"));
  try {
    const figures = await composeBookletFigures(
      { model, typefaces, icons, style: HOUSE_STYLE },
      views,
      { outDir, landscape },
    );
    const written = (await fs.readdir(outDir)).sort();
    return { figures, landscape, written, model };
  } finally {
    await fs.rm(outDir, { recursive: true, force: true });
  }
}

test("a view the landscape draws in tiers is drawn in rows, never as the frame's matrix", async () => {
  const { figures, landscape } = await figuresOf(null, { dense: "tiers" });
  assert.equal(landscape.get("dense"), "tiers");
  for (const [id, figure] of figures) {
    assert.ok(figure, `view ${id} is refused at every reduction`);
    assert.notEqual(
      figure.kind,
      "matrix",
      `view ${id} is drawn as a matrix, its landscape plate in tiers`,
    );
    assert.equal(figure.kind, "tiers", `view ${id} is drawn in ${figure.kind}, and not in rows`);
  }
});

test("a view the landscape draws as a matrix is drawn as one", async () => {
  const { figures, landscape } = await figuresOf("matrix");
  assert.equal(landscape.get("dense"), "matrix");
  assert.equal(figures.get("dense")?.kind, "matrix");
});

test("a view the frame cannot hold at any reduction keeps no figure, and no file is written for it", async () => {
  const ids = Array.from({ length: 16 }, (_, at) => `p${at}`);
  const model = validateModel(
    minimalModel({
      id: "crowded",
      title: "Crowded",
      kinds: { stage: { label: "stage", category: "backend", icon: "server" } },
      components: ids.map((id) => ({
        id,
        label: `${id} ${"a long label that keeps a card wide ".repeat(2).trim()}`,
        kind: "stage",
      })),
      relations: ids.slice(1).map((id, at) => ({
        id: `r${at}`,
        from: ids[at],
        to: id,
        label: "calls the next one in a long chain of parts",
      })),
      views: [{ id: "crowded", members: ids }],
    }),
  );
  const views = await planViews(model, async () => ({ fits: true, width: 1, height: 1 }));
  const plates = composePlates(model, views, typefaces, icons);
  const landscape = new Map(plates.map((plate) => [plate.views[0], "tiers"]));
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-figures-"));
  try {
    const figures = await composeBookletFigures(
      { model, typefaces, icons, style: HOUSE_STYLE },
      views,
      { outDir, landscape },
    );
    assert.equal(figures.get("crowded"), null, "the view is held as refused, and not as a figure");
    assert.deepEqual(await fs.readdir(outDir), [], "no figure is written for a view that has none");
  } finally {
    await fs.rm(outDir, { recursive: true, force: true });
  }
});

test("each figure fills the frame at its reduction, is written whole, and carries a card for every part", async () => {
  const { figures, written, model } = await figuresOf(null, { dense: "tiers" });
  const frame = figureFrame();
  const { page, split, figures: asked } = HOUSE.book;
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
    assert.ok(
      asked.reductions.includes(figure.reduction),
      `view ${view.id} is drawn at reduction ${figure.reduction}, which the tokens do not list`,
    );
    assert.equal(figure.width, Math.round(frame.width * figure.reduction));
    assert.ok(
      figure.height <= Math.round(frame.height * figure.reduction),
      `view ${view.id} is ${figure.height} pt tall in a frame of ${Math.round(frame.height * figure.reduction)} pt`,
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
