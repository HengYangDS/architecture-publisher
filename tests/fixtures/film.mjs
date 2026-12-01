import fs from "node:fs/promises";
import { headLinesOf } from "../../src/edition/head.mjs";
import { validateModel } from "../../src/model/load.mjs";
import { planViews } from "../../src/plan/views.mjs";
import { admitsView, composePlates } from "../../src/poster/compose/plates.mjs";
import { HOUSE_TOKENS, icons, part, stripStyle, typefaces } from "./strips.mjs";

// The film view's parts as the English edition of Film Kit states them: each one file of its whole bytes, in its newest
// age band.
const FILM = {
  "console-command": [22115, 0],
  "narration-command": [8093, 0],
  "film-and-editions": [122573, 0],
  "word-checks": [129419, 0],
  "thought-takes": [99940, 0],
  "picture-audits": [312951, 0],
  "picture-rendering": [205939, 0],
};

/**
 * The film view of the Film Kit's English edition (models/filmkit-film.json), its strips drawn as its edition draws
 * them, and its plate as the build composes it.
 */
export async function filmPlate() {
  const read = JSON.parse(
    await fs.readFile(new URL("./models/filmkit-film.json", import.meta.url), "utf8"),
  );
  const model = validateModel(read);
  const parts = new Map(
    Object.entries(FILM).map(([id, [bytes, band]]) => [id, part([[`${id}/all`, bytes, band]])]),
  );
  const style = { ...stripStyle(HOUSE_TOKENS, parts, model), head: headLinesOf };
  const views = await planViews(model, async (view) =>
    admitsView(model, view, typefaces, icons, style),
  );
  const [plate] = composePlates(model, views, typefaces, icons, style);
  return plate;
}
