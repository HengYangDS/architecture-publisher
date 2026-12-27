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
  releases: [
    {
      name: "v0.1.0",
      commit: "0".repeat(40),
      date: "2026-01-01",
      time: 1767225600,
      commits: 1,
      files: 1,
    },
    {
      name: "v0.2.0",
      commit: "1".repeat(40),
      date: "2026-01-02",
      time: 1767312000,
      commits: 2,
      files: 2,
    },
  ],
});
const change = () => ({
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
  parts: [
    { id: "a", bytesBefore: 900, bytesAfter: 1024, kept: 1, altered: 0, added: 0, removed: 0 },
  ],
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
        words.whereabouts.answer({ parts: count, places: count, shared: count }),
        words.whereabouts.files(count),
        words.whereabouts.directories(count),
        words.whereabouts.parts(count),
        words.history.answer({ releases: count, days: count, families: count }),
        words.history.commits(count),
        words.history.files(count),
        words.change.answer({
          parts: count,
          changedParts: count,
          kept: count,
          altered: count,
          added: count,
          removed: count,
        }),
        words.change.unchanged(count, count, "A"),
        words.change.account(count, count, count, "docs/ 1"),
        words.opened.answer({ files: count, kb: "1", relations: count }),
        words.opened.files(count),
        words.opened.relations(count),
      ]) {
        assert.equal(typeof said, "string", `${locale}: ${said}`);
        assert.ok(said.length > 0, `${locale}: empty`);
        assert.doesNotMatch(said, /undefined|null|NaN/u, `${locale}: ${said}`);
      }
    }
    assert.notEqual(
      carrierWordsOf(locale).questions(1),
      carrierWordsOf(locale).questions(2),
      locale,
    );
    for (const kind of ["linear", "sqrt", "log1p"]) {
      const named = words.history.scaleName(kind);
      assert.equal(typeof named, "string", `${locale} ${kind}`);
      assert.ok(named.length > 0, `${locale} ${kind}`);
    }
    assert.equal(typeof words.change.account(1, 1, 0, ""), "string", locale);
  }
  assert.equal(carrierWordsOf(undefined), carrierWordsOf("en"));
  assert.equal(carrierWordsOf("xx"), carrierWordsOf("en"));
});
