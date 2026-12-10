import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { plateKey } from "../src/names.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { SET, evalEdition, plateOf } from "./fixtures/edition-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A plate's notes, the discs on its cards and before its notes, and its title block with its locator, as the house
// class sets them (src/overview/house.typ): read back from Typst, which refuses a line wider than its column and a
// title block wider than the body. Each test typesets an edition.

const AUTHORITY = fileURLToPath(
  new URL("./fixtures/models/aigw-client-authority.json", import.meta.url),
);

test("a plate with its notes beside its figure, discs on its cards and a locator in its title block is set", async (t) => {
  const { model } = await loadModel(AUTHORITY, { icon: icons.has });
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  const plates = composePlates(model, views, typefaces, icons);
  const [plate] = plates;
  assert.equal(plate.composition.notes.place, "beside");
  assert.ok(plate.discs.length > 0);
  // Typst sets every note's line within its column and the title block within the body, or refuses the page.
  const set = await evalEdition(t, { model, plates }, SET);
  const page = new Map(set.outlined).get(plateKey(plate.page));
  assert.ok(page > 0, "the plate has its page");
  // The title block's first field leads from the plate's page to the contents.
  assert.ok(set.links.some((link) => link.page === page && link.to === "archpub-contents"));
});

test("a title block wider than the body is refused, since its text is never shrunk", async (t) => {
  // Thirty editors make the field that names them wider than the body.
  const model = validateModel(
    minimalModel({
      editors: Array.from({ length: 30 }, (_, index) => ({ name: `Editor number ${index + 1}` })),
    }),
  );
  await assert.rejects(evalEdition(t, { model, plates: [plateOf(1)] }, SET), (error) =>
    /edition_title_block_too_long/u.test(error.stderr),
  );
});
