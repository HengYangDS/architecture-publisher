import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// The relations that many wires bring into one card may run on one trunk where that wires no worse
// (src/poster/compose/structure.mjs).

test("the relations into one card run on a trunk, each still drawn", async () => {
  const model = validateModel(
    JSON.parse(
      await fs.readFile(new URL("./fixtures/models/ethos-lanes.json", import.meta.url), "utf8"),
    ),
  );
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  const [plate] = composePlates(model, views, typefaces, icons);
  const { paths } = plate.report;
  assert.ok(paths.some((/** @type {any} */ { relations }) => relations.length > 1));
  const drawn = new Set(
    paths.flatMap(({ relations }) => relations.map((/** @type {any} */ one) => one.id ?? one)),
  );
  assert.equal(drawn.size, views[0].relations.length);
});
