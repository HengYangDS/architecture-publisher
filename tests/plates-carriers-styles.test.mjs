import assert from "node:assert/strict";
import test from "node:test";
import { paletteStyle } from "../src/style.mjs";
import { carrierWordsOf } from "../src/plates/carrier-words.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured } from "./fixtures/opened-part.mjs";

// The repository section's four pages in the six page styles and the five languages: one record draws the same
// headings, section labels and page count in every style, and no style overflows or leaves a carrier page without
// its section label.

const STYLES = ["register", "drawing", "monograph", "swiss", "notebook", "terminal"];
const LOCALES = ["en", "zh-CN", "zh-TW", "es", "ko"];

const releases = () => ({
  releases: [],
  tags: {
    "v0.1.0": { commit: "0".repeat(40), date: "2026-01-01" },
    "v0.2.0": { commit: "1".repeat(40), date: "2026-01-02" },
  },
});
const change = () => ({
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
});
const facts = () =>
  factsWith({ a: measured({ "src/a.mjs": 1024 }), b: measured({ "src/b.mjs": 512 }) });

const modelOf = (locale, style) =>
  validateModel(
    minimalModel({
      locale,
      ...(style === "register" ? {} : { style: "style.json" }),
      kinds: { core: { label: "Core" } },
      components: [
        { id: "a", label: "Alpha", kind: "core" },
        { id: "b", label: "Beta" },
      ],
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] }],
      history: [
        { name: "Start", release: "v0.1.0", change: "The first cut." },
        { name: "Next", release: "v0.2.0", change: "The second cut." },
      ],
      changes: [{ name: "cut", title: "A cut", why: "Why.", what: "What.", parts: ["a"] }],
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
    }),
    style === "register"
      ? undefined
      : { styleFile: { path: "style.json", sha256: null, parsed: { house: style } } },
  );

for (const style of STYLES) {
  test(`the repository section's four pages stand in the ${style} style`, async (t) => {
    const model = modelOf("en", style);
    const tokens = style === "register" ? undefined : paletteStyle(model, facts()).style.tokens;
    const input = {
      model,
      plates: [plateOf(1, ["a", "b"])],
      facts: facts(),
      history: releases(),
      change: change(),
      tokens,
    };
    const set = await evalPlates(t, input, PAGE);
    for (const label of [
      "archpub-whereabouts",
      "archpub-opened",
      "archpub-history",
      "archpub-change",
      "archpub-index",
    ])
      assert.ok(
        set.headings.some((one) => one.label === label),
        `${style}: no ${label}`,
      );
    const texts = set.boxes.map(({ text }) => text);
    for (const n of [1, 2, 3, 4])
      assert.ok(texts.includes(carrierWordsOf("en").section(n)), `${style}: no section label ${n}`);
    // The same record bytes in every style: the carrier records do not depend on the page style.
    const record = recordOf(input);
    const carrierBytes = (one) =>
      JSON.stringify({
        order: one.carrierOrder,
        carriers: one.carriers,
        whereabouts: one.whereabouts,
        opened: one.opened,
        history: one.history,
        change: one.change,
      });
    const register = recordOf({
      model: modelOf("en", "register"),
      plates: [plateOf(1, ["a", "b"])],
      facts: facts(),
      history: releases(),
      change: change(),
    });
    assert.equal(carrierBytes(record), carrierBytes(register), `${style}: carrier record differs`);
    assert.deepEqual(record.carrierOrder, [
      "archpub-whereabouts",
      "archpub-opened",
      "archpub-history",
      "archpub-change",
    ]);
  });
}

for (const locale of LOCALES) {
  test(`the repository section's section labels are set in the ${locale} words`, async (t) => {
    const model = modelOf(locale, "register");
    const set = await evalPlates(
      t,
      {
        model,
        plates: [plateOf(1, ["a", "b"])],
        facts: facts(),
        history: releases(),
        change: change(),
      },
      PAGE,
    );
    const texts = set.boxes.map(({ text }) => text);
    for (const n of [1, 2, 3, 4]) {
      const section = carrierWordsOf(locale).section(n);
      assert.ok(texts.includes(section), `${locale}: no ${section}`);
    }
  });
}

test("every language words its carriers for one and for many without a broken phrase", () => {
  for (const locale of LOCALES) {
    const words = platesWordsOf(locale);
    for (const count of [1, 2]) {
      for (const said of [
        carrierWordsOf(locale).questions(count),
        words.whereabouts.answer({ parts: count, boxes: count, shared: count }),
        words.history.answer({ nodes: count, from: "2026-01-01", to: "2026-01-02" }),
        words.change.answer({ changes: count, earlier: "v0.1.0" }),
        words.opened.answer({ files: count, relations: count }),
        words.opened.leaves("calls"),
        words.opened.arrives("calls"),
      ]) {
        assert.equal(typeof said, "string", `${locale}: ${said}`);
        assert.ok(said.length > 0, `${locale}: empty`);
        assert.doesNotMatch(said, /undefined|null|NaN/u, `${locale}: ${said}`);
      }
    }
    for (const said of [
      words.whereabouts.legend.box,
      words.whereabouts.legend.chip,
      words.opened.legend.dot,
      words.opened.legend.box,
      words.history.legend.dot,
      words.change.why,
      words.change.what,
      words.change.parts,
    ]) {
      assert.equal(typeof said, "string", `${locale}: ${said}`);
      assert.ok(said.length > 0, `${locale}: empty`);
    }
  }
  assert.equal(carrierWordsOf(undefined), carrierWordsOf("en"));
  assert.equal(carrierWordsOf("xx"), carrierWordsOf("en"));
});
