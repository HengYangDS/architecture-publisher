import assert from "node:assert/strict";
import test from "node:test";
import { paletteStyle } from "../src/style.mjs";
import { carrierWordsOf } from "../src/plates/carrier-words.mjs";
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
    // The same record bytes in every style: the record does not depend on the style.
    const record = recordOf(input);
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
