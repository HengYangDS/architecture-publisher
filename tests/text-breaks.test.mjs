import assert from "node:assert/strict";
import test from "node:test";
import { atoms, joined, spreadAtoms } from "../src/breaks.mjs";
import { HOUSE } from "../src/house.mjs";
import { loadIcons } from "../src/icons.mjs";
import { wordsOf } from "../src/locale.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { loadTypefaces, requireGlyphs } from "../src/poster/text.mjs";
import { graphModel } from "./fixtures/models.mjs";

const [typefaces, icons] = await Promise.all([loadTypefaces(), loadIcons()]);
const style = { size: 18, weight: 400, line: 26 };
const units = (text) => atoms(text).map(({ gap, text: unit }) => `${gap}${unit}`);

test("spaced writing breaks at its spaces and unspaced writing between its characters", () => {
  assert.deepEqual(units("Source  archpub\tat 1234"), ["Source", " archpub", " at", " 1234"]);
  assert.deepEqual(units("데이터 서비스 계층"), ["데이터", " 서비스", " 계층"]);
  assert.deepEqual(units("认证服务"), ["认", "证", "服", "务"]);
  // A run of other characters inside unspaced text stays whole.
  assert.deepEqual(units("LikeC4的视图"), ["LikeC4", "的", "视", "图"]);
  // Closing marks stay with the character before them, opening marks with the one after.
  assert.deepEqual(units("调用（OAuth）数据库。然后"), [
    "调",
    "用",
    "（OAuth）",
    "数",
    "据",
    "库。",
    "然",
    "后",
  ]);
  assert.deepEqual(units("“引用”和「括号」"), ["“引", "用”", "和", "「括", "号」"]);
  assert.deepEqual(units("サーバーを"), ["サー", "バー", "を"]);
  for (const text of ["认证服务（OAuth）调用数据库。", "a b  c", "LikeC4的视图, 再导入"])
    assert.equal(joined(atoms(text)), text.replace(/\s+/gu, " ").trim());
});

test("a setter's atoms let a path end a line after its slash, keep a hyphened name whole, and say where a phrase ends", () => {
  const pieces = spreadAtoms(
    "replayed by lane refresh-base; see docs/README.md, --expect-head and v0.2.0-beta.10.",
  );
  assert.deepEqual(
    pieces.map(({ gap, text }) => `${gap}${text}`),
    // A slash inside a word, between letters or digits, ends a piece. A hyphen ends none: a command, an option
    // and a version are each one name, and a hyphen at a line's end could be the setter's.
    [
      "replayed",
      " by",
      " lane",
      " refresh-base;",
      " see",
      " docs/",
      "README.md,",
      " --expect-head",
      " and",
      " v0.2.0-beta.10.",
    ],
  );
  assert.deepEqual(
    pieces.filter(({ pause }) => pause).map(({ text }) => text),
    ["refresh-base;", "README.md,", "v0.2.0-beta.10."],
  );
  // Text written without spaces keeps its units; a word of another script inside it is split as any word is.
  assert.deepEqual(
    spreadAtoms("见 docs/README.md。").map(({ gap, text }) => `${gap}${text}`),
    ["见", " docs/", "README.md。"],
  );
});

test("a no-break space keeps the words beside it on one line", () => {
  for (const space of ["\u00A0", "\u2007", "\u202F", "\uFEFF"])
    assert.deepEqual(units(`the 9th search in 60${space}s`), [
      "the",
      " 9th",
      " search",
      " in",
      ` 60${space}s`,
    ]);
  // Where "s" would start a line alone after a space, "60 s" moves down whole.
  const text = "the 9th search in 60\u00A0s";
  const width = typefaces.measure("the 9th search in 60", style);
  assert.deepEqual(typefaces.wrap(text, width, style), ["the 9th search in", "60\u00A0s"]);
  assert.deepEqual(typefaces.wrap(text.replace("\u00A0", " "), width, style), [
    "the 9th search in 60",
    "s",
  ]);
});

test("unspaced text wraps between characters and never starts a line with a closing mark", () => {
  const text = "认证服务调用订单数据库，然后返回结果。";
  const width = typefaces.measure("认证服务调用", style);
  const lines = typefaces.wrap(text, width, style);
  assert.ok(lines.length > 1);
  assert.equal(lines.join(""), text);
  for (const line of lines) {
    assert.ok(typefaces.measure(line, style) <= width, line);
    assert.doesNotMatch(line, /^[，。、]/u);
  }
  // A Latin text still wraps between its words, as before.
  assert.deepEqual(typefaces.wrap("one two three", typefaces.measure("one two", style), style), [
    "one two",
    "three",
  ]);
});

test("a detail wraps between its values with the list marks of the model's language", () => {
  const zh = wordsOf("zh-CN");
  const width = typefaces.measure("存储：订单、购物车、", style);
  const lines = typefaces.detailLines(zh, "存储", ["订单", "购物车", "用户", "库存"], width, style);
  assert.deepEqual(lines, ["存储：订单、购物车、", "用户、库存"]);
  const en = wordsOf("en");
  assert.deepEqual(
    typefaces.detailLines(
      en,
      "stores",
      ["orders", "carts"],
      typefaces.measure("stores:", style) * 3,
      style,
    ),
    ["stores: orders, carts"],
  );
});

test("a model written in Chinese composes into plates without breaking a label apart", async () => {
  const labels = ["网关服务", "订单服务", "支付服务提供方", "库存服务", "消息队列", "订单数据库"];
  const model = validateModel(
    graphModel(
      6,
      [
        [1, 2, "路由订单"],
        [2, 3, "发起扣款"],
        [2, 4, "预留库存"],
        [2, 5, "投递事件"],
        [2, 6, "写入订单"],
      ],
      {
        locale: "zh-CN",
        title: "商店",
        question: "一次下单经过哪些部分？",
        components: labels.map((label, index) => ({
          id: `c${index + 1}`,
          label,
          details: { 职责: [`处理第 ${index + 1} 步`] },
        })),
      },
    ),
  );
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  const plates = composePlates(model, views, typefaces, icons);
  assert.ok(plates.length >= 1);
  const runs = new Set(plates.flatMap((plate) => plate.runs.map(({ text }) => text)));
  for (const label of labels) assert.ok(runs.has(label), label);
  for (const plate of plates) assert.doesNotMatch(plate.svg, /<text|NaN|undefined/u);
});

test("the summary's face measures Source Serif 4, and Han beside Latin text takes a quarter em", () => {
  const serif = { size: 17, weight: 400, line: 24, face: "serif" };
  const sans = { size: 17, weight: 400, line: 24 };
  // Source Serif 4 sets "Summary" wider than Source Sans 3 does.
  assert.ok(typefaces.measure("Summary", serif) > typefaces.measure("Summary", sans));
  // Typst sets a quarter em between Han and Latin text; the engine measures it too.
  assert.equal(
    typefaces.measure("视图view", serif),
    typefaces.measure("视图", serif) + 17 / 4 + typefaces.measure("view", serif),
  );
  // Typst sets a closing mark at a line's end, an opening mark at its start and one of two marks side by side in
  // half their width; these are the widths it sets at 17 points.
  assert.equal(typefaces.measure("视）。", serif), 34);
  assert.equal(typefaces.measure("（视", serif), 25.5);
  assert.equal(typefaces.measure("视）（视", serif), 59.5);
  // A summary breaks within its measure, Han between characters and Latin at spaces.
  const lines = typefaces.wrap(
    "每个容器服务银行的一个渠道，并调用下一层的 API 网关。".repeat(4),
    32 * 17,
    serif,
  );
  assert.ok(lines.length > 1);
  for (const line of lines) assert.ok(typefaces.measure(line, serif) <= 32 * 17, line);
});

test("letters the CJK face lacks are set in the Latin, Greek and Cyrillic face", () => {
  for (const text of ["Łódź usługa", "Příliš žluťoučký", "Ağ geçidi", "Привіт, світ", "Ελληνικά ά"])
    assert.deepEqual(typefaces.missing(text), [], text);
  // A text the CJK face draws whole is measured run by run, so a word never mixes faces.
  assert.equal(
    typefaces.measure("认证 Łódź", style),
    typefaces.measure("认证 ", style) + typefaces.measure("Łódź", style),
  );
});

test("right-to-left and shaped scripts are refused by name, and undrawable characters as missing", () => {
  assert.throws(
    () =>
      requireGlyphs(typefaces, [
        { path: "/title", text: "مرحبا" },
        { path: "/summary", text: "नमस्ते" },
        { path: "/components/0/label", text: "smile 😀" },
      ]),
    (error) =>
      error.code === "glyphs_missing" &&
      JSON.stringify(error.problems.map(({ code, path }) => [code, path])) ===
        JSON.stringify([
          ["script_unsupported", "/title"],
          ["script_unsupported", "/summary"],
          ["glyph_missing", "/components/0/label"],
        ]),
  );
});

test("a space after Han takes no pair kerning from the glyph after it, as Typst sets it", async () => {
  const work = await loadTypefaces(
    {
      ...HOUSE.faces,
      sans: "Work Sans",
      serif: "Work Sans",
      display: "Work Sans",
    },
    700,
  );
  const sans = { size: 20, weight: 400, line: 26 };
  // Work Sans kerns a space against a following capital: " A" is 0.8 points narrower than its two glyphs.
  assert.ok(work.measure(" A", sans) < work.measure(" ", sans) + work.measure("A", sans));
  // After Han, Typst sets the space as a run of its own: the line is the three widths summed, as measured in Typst.
  assert.equal(
    work.measure("运行 A", sans),
    work.measure("运行", sans) + work.measure(" ", sans) + work.measure("A", sans),
  );
  assert.equal(work.measure("运行 ARCHIFY", sans), 131.16);
  // After a Latin letter the space still kerns with the capital beside it.
  assert.equal(work.measure("x A", sans), 29.48);
  // CJK punctuation ends the run as Han does: Typst sets no kerning after its space either.
  assert.equal(
    work.measure("运。 A", sans),
    work.measure("运。", sans) + work.measure(" ", sans) + work.measure("A", sans),
  );
});
