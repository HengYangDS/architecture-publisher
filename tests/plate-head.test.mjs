import assert from "node:assert/strict";
import test from "node:test";
import { headLinesOf, headOf } from "../src/plates/head.mjs";
import { backOf } from "../src/plates/back.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { HOUSE } from "../src/house.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";

// The head of a plate whose figure keeps the full body holds the view's summary only where the engine's lines fit it,
// measured as the house class sets the answer there (src/overview/house.typ): the publisher's English files plate was
// refused on 2026-11-29 for a summary the planner put in a head that could not hold it.

const typefaces = await loadTypefaces();
const model = { locale: "en", components: [], overview: null };
const view = (
  /** @type {Partial<{ title: string, question: string, summary: string }>} */ said,
) => ({
  id: "files",
  title: "Files",
  question: "Where does each file go?",
  summary: "Each file goes to its most specific claim.",
  ...said,
});

test("a short summary is held in the head, on lines no wider than the head", () => {
  const lines = headLinesOf(typefaces, model, view({}));
  assert.deepEqual(lines, ["Each file goes to its most specific claim."]);
});

test("a summary longer than the head's lines is not held there: the publisher's files plate", () => {
  // The English plates of the publisher's own work, pinned at v0.22.0: its title and question leave the head about
  // 900 points, where the summary takes four lines.
  const files = view({
    title: "Files at the pinned revision",
    question:
      "How does a build give each file to the component that claims it, and what does the archpub check command report?",
    summary:
      "At the pinned revision, File binding gives each file in the scope to its most specific claim and reads its digest, size and last change; from these the Measured facts check gives each part its size and each file its age band, and the data keeps one row of evidence for each path. The coverage report counts owned, uncovered and excluded files; the re-pin worklist lists what moving the pin changes.",
  });
  assert.equal(headLinesOf(typefaces, model, files), null);
  // Its first sentence alone is held.
  const first = files.summary.slice(0, files.summary.indexOf(" The coverage"));
  assert.ok(headLinesOf(typefaces, model, { ...files, summary: first })?.length);
});

test("a title that leaves the head narrower than its least measure holds no summary", () => {
  const title =
    "A title long enough to run nearly all the way across the head of its plate, leaving it no room";
  const style = { size: HOUSE.sizes.title, weight: 400, face: "display" };
  const left =
    HOUSE.page.width - HOUSE.page.margin - HOUSE.plates.claim - HOUSE.plates.answer.after;
  assert.ok(
    left - typefaces.measure(title, style) < HOUSE.plates.answer.least * HOUSE.summary.size,
  );
  assert.equal(headLinesOf(typefaces, model, view({ title })), null);
});

test("the line back moves the head right by its gap and words, and gives way to the plates' word for the overview", () => {
  const lead = { size: HOUSE.sizes.text, weight: 400 };
  const back = (/** @type {string} */ words) =>
    HOUSE.plates.back + typefaces.typesetWidth(`↖ ${words}`, lead);
  const bare = headOf(typefaces, model, view({}));
  const named = {
    ...model,
    overview: { blocks: [{ view: "files", title: "Where each file goes" }] },
  };
  assert.equal(headOf(typefaces, named, view({})).x, bare.x + back("Where each file goes"));
  // Words that would pass the margin give way to the plates' word for the overview.
  const long = {
    ...model,
    overview: { blocks: [{ view: "files", title: "Where ".repeat(60).trim() }] },
  };
  assert.equal(headOf(typefaces, long, view({})).x, bare.x + back(platesWordsOf("en").overview));
});

test("a view that asks no question sets its head from its title alone", () => {
  const style = { size: HOUSE.sizes.title, weight: 400, face: "display" };
  const unasked = headOf(typefaces, model, view({ question: undefined }));
  assert.deepEqual(unasked.lines, ["Each file goes to its most specific claim."]);
  assert.equal(
    unasked.x,
    HOUSE.plates.claim + typefaces.measure("Files", style) + HOUSE.plates.answer.after,
  );
});

test("where even the plates' word for the overview cannot fit, the head carries no line back", () => {
  const lead = { size: HOUSE.sizes.text, weight: 400 };
  const question = "How does the build set each file? ".repeat(40).trim();
  const room =
    HOUSE.page.width -
    HOUSE.page.margin +
    0.5 -
    HOUSE.plates.claim -
    HOUSE.plates.back -
    typefaces.typesetWidth(question, lead);
  assert.ok(room < typefaces.typesetWidth(`↖ ${platesWordsOf("en").overview}`, lead));
  const named = {
    ...model,
    overview: { blocks: [{ view: "files", title: "Where each file goes" }] },
  };
  // No line back leaves the head exactly where a head with no overview at all sets it.
  assert.equal(
    headOf(typefaces, named, view({ question })).x,
    headOf(typefaces, { ...model, overview: null }, view({ question })).x,
  );
});

test("the line back takes a title, else a label, else the part's label, and none where nothing names the view", () => {
  const components = [{ id: "core", label: "Core" }];
  const withOverview = (...blocks) => ({ ...model, components, overview: { blocks } });
  const back = (blocks) => backOf(withOverview(...blocks), ["files"], "Files", "Overview");
  assert.equal(back([{ view: "files", title: "Where each file goes" }]), "Where each file goes");
  assert.equal(back([{ view: "files", label: "Files at the pin" }]), "Files at the pin");
  assert.equal(back([{ view: "files", part: "core" }]), "Core");
  // Words that are the plate's own title give way to the plates' word for the overview.
  assert.equal(back([{ view: "files", title: "Files" }]), "Overview");
  // An element that names a view but carries no words of its own takes the plates' word for the overview.
  assert.equal(back([{ view: "files" }]), "Overview");
  assert.equal(back([{ view: "other" }]), null);
});
