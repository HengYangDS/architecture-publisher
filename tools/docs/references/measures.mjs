// The blocks references.mjs writes from the plates' measures: the grid every figure stands on, which the house's tokens
// state (src/house.json), and those the code states as constants of its own modules, which no table holds: the spans of
// the age bands the plates sort their files into (src/facts/ages.mjs), the image widths the trials of the line values
// measured at (tests/fixtures/line-tables.mjs), and the balance gates a plate is measured against
// (src/poster/compose/gates.mjs) with the side of the square a hole is counted in (src/poster/balance.mjs). The writer
// reads declared files; it imports these modules of the tree as they stand, each for the reason given where it is read,
// and writes the sentence of the reference that names each.
import { counted, exported, listed, numbers, readJson } from "./text.mjs";

const HOUSE = "src/house.json";
const AGES = "src/facts/ages.mjs";
const TRIALS = "tests/fixtures/line-tables.mjs";
const GATES = "src/poster/compose/gates.mjs";
const BALANCE = "src/poster/balance.mjs";
const DAY = 24 * 60 * 60;

/** One number a source states, refused by name when it states none. */
const number = (
  /** @type {string} */ file,
  /** @type {unknown} */ value,
  /** @type {string} */ what,
) => numbers(file, [value], what)[0];

/** A share as a sentence says it, in percent to a tenth. */
const percent = (/** @type {number} */ share) => `${Math.round(share * 1000) / 10} percent`;

/**
 * The spans of the age bands the plates sort their files into, in whole days, newest first. They are the definition
 * of the property `file-age-band`, stated once by the module that sorts a file by them and read from it by the facts'
 * catalogue and the plates' record; a table would serve the writer alone, so the writer imports the module too.
 * @param {string} root
 */
export const ageSpans = async (root) =>
  numbers(AGES, (await exported(root, AGES, "BANDS")).spans, "spans of BANDS").map((span) =>
    Math.round(span / DAY),
  );

/** A span of whole days as a sentence says it: in weeks where it is whole weeks, otherwise in days. */
const spoken = (/** @type {number} */ days) => {
  if (days % 7) return days === 1 ? "a day" : `${days} days`;
  return days === 7 ? "a week" : `${counted(days / 7)} weeks`;
};

/**
 * The blocks of the plates' measures, read from the tree at `root`.
 * @param {string} root
 */
export async function measuresBlocks(root) {
  // The grid is the house's, one for every style. A card and a way are said by what they hold, since their width in
  // points follows from the style's face and the work's type step.
  const { grid } = (await readJson(root, HOUSE)).plates;
  const measure = (/** @type {string} */ name) =>
    number(HOUSE, grid[name], `${name} in plates.grid`);
  const strip = measure("strip");
  const columns =
    `A card of a plate is wide enough for a name of about ${measure("letters")} letters in the style's own face, and two cards of a row stand ` +
    `${measure("way")} ems of a name apart, where their wires run; the figure takes as many columns as its region holds of these, and a tier of more cards than it has columns is set in further rows.`;

  // The sentence names a middle band, as a plate's key does, so it is written for three bands, of two spans. Each
  // bound is said in the words its whole days give; a month has no fixed number of days.
  const spans = await ageSpans(root);
  if (!spans.length) throw new Error(`references_bands_unnamed: ${AGES} states no spans of BANDS`);
  const bounds = spans.map(spoken);
  // Each band after the newest is named from the bound before it, so a band added to BANDS is named without an edit.
  const bands = bounds.map((span, index) =>
    index ? `over ${bounds[index - 1]} and within ${span}` : `changed within ${span}`,
  );

  // The widths are the trials': the tests that measure the line values at them are their only other reader and no
  // plate is drawn at them, so the writer imports the fixture that states them rather than a table beside it. The
  // first is the drawing space's own, in which one pixel is one pixel of the image.
  const widths = numbers(TRIALS, await exported(root, TRIALS, "WIDTHS"), "widths in WIDTHS");
  /** A pixel of the drawing space in pixels of an image `width` wide, to the thousandth. */
  const pixel = (/** @type {number} */ width) => Math.round((width / widths[0]) * 1000) / 1000;
  const pixels = widths.map((width, index) =>
    index ? `${pixel(width)} px of one ${width} px wide` : `one pixel of an image ${width} px wide`,
  );

  // The gates stand beside the code that measures a plate against them, with the pages they were calibrated on, and the
  // hole's side beside the measure that counts holes; both are the drawing's, so the writer imports them. In the house's
  // tokens they would serve the writer alone, and the plates' manifest records the tokens' digest, so the plates' bytes
  // would change. The sentence says each gate, in the order the gates state them, by a clause of its own; a gate it has
  // no clause for stops it.
  const gates = await exported(root, GATES, "GATES");
  const hole = number(BALANCE, await exported(root, BALANCE, "HOLE"), "HOLE");
  const limit = (/** @type {string} */ name) => number(GATES, gates[name], `${name} in GATES`);
  /** @type {Record<string, () => string>} */
  const clauses = {
    emptyShare: () =>
      `its largest blank rectangle covers at most ${percent(limit("emptyShare"))} of it`,
    band: () => `no blank band ${limit("band")} px or taller runs across it`,
    holes: () =>
      `at most ${percent(limit("holes"))} of it lies in empty squares of ${hole} px or more`,
    centroid: () => {
      const bounds = numbers(GATES, gates.centroid, "centroid in GATES");
      if (bounds.length !== 2)
        throw new Error(
          `references_set_missing: ${GATES} states no bound across and down in centroid of GATES`,
        );
      const [across, down] = bounds.map(percent);
      const way = across === down ? "across and down" : `across and ${down} down`;
      return `its centre of mass lies within ${across} of the centre ${way}`;
    },
  };
  const said = Object.keys(gates).map((name) => {
    if (!Object.hasOwn(clauses, name))
      throw new Error(
        `references_gate_unnamed: ${GATES} states the gate ${name}, which the sentence does not say`,
      );
    return clauses[name]();
  });
  // Each clause has a verb of its own, so the last takes a comma before its "and" and is not read as the one before's.
  const gatesSentence = () =>
    `Each plate is measured against ${counted(said.length)} balance gates over the body: ${new Intl.ListFormat("en-US").format(said)}.`;

  return [
    {
      file: "docs/reference/model.md",
      name: "strip-length",
      source: HOUSE,
      text: () =>
        `The plates draw their largest part ${strip} ems of a card's name long, at the work's own type step, so every strip stands within its card and all are read on one scale.`,
    },
    {
      file: "docs/reference/model.md",
      name: "age-bands",
      source: AGES,
      text: () =>
        `The plates sort their files into the same ${counted(bands.length + 1)} age bands, counted back from the pin's commit: ${bands.join(", ")}, and earlier; the key names each middle band by both bounds.`,
    },
    {
      file: "docs/reference/lines.md",
      name: "widths",
      source: TRIALS,
      text: () =>
        `Values are in the plate's drawing space, in which one pixel is ${listed(pixels)}: the ${counted(widths.length)} widths the trials measured at.`,
    },
    {
      file: "docs/reference/operations.md",
      name: "balance-gates",
      source: `${GATES} and ${BALANCE}`,
      text: gatesSentence,
    },
    ...["docs/reference/model.md", "skills/architecture-publisher/SKILL.md"].map((file) => ({
      file,
      name: "grid-columns",
      source: HOUSE,
      text: () => columns,
    })),
  ];
}
