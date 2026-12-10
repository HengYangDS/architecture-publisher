import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import { resolvedTokens } from "../../src/house.mjs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { bookletRecord } from "../../src/booklet/record.mjs";
import { numberCards } from "../../src/booklet/numbers.mjs";

/**
 * A booklet's work as the tests stage it: two views, the first showing seven parts and the second two, each view's
 * figure carrying one card per part; the class, the house tokens and the record in a directory of the work's own,
 * and the document's page facts read back through the labels it sets.
 */

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, "../..");

const DETAIL =
  "the rows it keeps and how they are read, in a sentence long enough to wrap twice in its column";
const part = (id, label) => ({
  id,
  label,
  kind: "store",
  details: {
    [`what ${id} keeps`]: DETAIL,
    [`how ${id} is read`]: DETAIL,
    [`when ${id} is written`]: DETAIL,
    [`what ${id} refuses`]: DETAIL,
  },
  files: [`src/${id}.mjs`],
});

/** A work of two views: the first shows seven parts, more than a page's entries hold; the second shows two. */
const MODEL = Object.freeze({
  id: "booklet-page",
  title: "A booklet's page",
  question: "What does one view's page set?",
  summary: "One page for each view.",
  locale: "en",
  editors: [{ name: "Yang HENG" }],
  license: "CC BY 4.0",
  repository: { name: "sample", url: "https://example.com/sample", revision: "abcdef0123456789" },
  kinds: { store: { label: "Store" } },
  components: ["one", "two", "three", "four", "five", "six", "seven"].map((id) =>
    part(id, id.toUpperCase()),
  ),
  relations: [
    { from: "one", to: "two", label: "writes" },
    { from: "three", to: "four", label: null },
  ],
  views: [
    {
      id: "reading",
      title: "Reading",
      question: "How does a row come back?",
      summary: "Through the index, one row at a time.",
      members: ["one", "two", "three", "four", "five", "six", "seven"],
    },
    {
      id: "writing",
      title: "Writing",
      question: "How does a row go in?",
      summary: "Through the gate.",
      members: ["one", "three"],
    },
  ],
  overview: {
    claim: "The work in one statement",
    lead: "Two views, seven parts.",
    course: { steps: [{ id: "s1", label: "Reading first", view: "reading" }] },
  },
});

/** The same two views in Chinese: the page's lines are full-width, so the justification's gaps can be measured. */
const ZH_DETAIL = "这一条记录说明部件读入、核对并写回的全部过程，以及在每条路径上留下的痕迹";
const zhPart = (id) => ({
  id,
  label: id,
  kind: "store",
  details: {
    读入什么: ZH_DETAIL,
    如何核对: ZH_DETAIL,
    何时写回: ZH_DETAIL,
    拒绝什么: ZH_DETAIL,
  },
  files: [`src/${id}.mjs`],
});

export const ZH_MODEL = Object.freeze({
  id: "booklet-page-zh",
  title: "纵版书页的中文试件",
  question: "一个视图的一页放什么？",
  summary: "每个视图一页。",
  locale: "zh-CN",
  editors: [{ name: "Yang HENG" }],
  license: "CC BY 4.0",
  repository: { name: "sample", url: "https://example.com/sample", revision: "abcdef0123456789" },
  kinds: { store: { label: "存储" } },
  components: ["one", "two", "three", "four", "five", "six", "seven"].map(zhPart),
  relations: [
    { from: "one", to: "two", label: "写入" },
    { from: "three", to: "four", label: null },
  ],
  views: [
    {
      id: "reading",
      title: "读入",
      question: "一行怎样回到眼前？",
      summary: "经由索引，一次一行。",
      members: ["one", "two", "three", "four", "five", "six", "seven"],
    },
    {
      id: "writing",
      title: "写回",
      question: "一行怎样写进去？",
      summary: "经由闸门。",
      members: ["one", "three"],
    },
  ],
  overview: {
    claim: "这部作品的一句话",
    lead: "两个视图，七个部件。",
    course: { steps: [{ id: "s1", label: "先读", view: "reading" }] },
  },
});

/** The figures' cards for every part each view holds, numbered as the composer numbers them; the record refuses a
 * figure that leaves one out. */
const figuresFor = (model) =>
  new Map(
    model.views.map((view) => {
      const cards = view.members.map((id, at) => ({ id, x: 40, y: at * 70, w: 240, h: 60 }));
      const numbers = numberCards(cards);
      return [
        view.id,
        {
          file: `figures/${view.id}.svg`,
          width: 800,
          height: 600,
          // The type a figure's card stands in, as the composer records it: the page refuses a figure it would have to
          // set below its own smallest printed type.
          type: { name: 14, kind: 11 },
          cards: cards.map((card) => ({ ...card, number: numbers.get(card.id) })),
        },
      ];
    }),
  );

/** A figure's file at its own declared size: a view whose figure is short leaves its band's slack visible. */
const svgOf = (width, height) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
  `<rect x="40" y="40" width="${width - 80}" height="${height - 80}" fill="#e8e8e8" stroke="#333"/></svg>`;

/** The booklet's record, with a change applied to it: each call builds its own, and no word of it is frozen deep. */
export const recordOf = (change = (record) => record, model = MODEL) => {
  const one = structuredClone(model);
  const record = bookletRecord({
    model: one,
    data: { pin: {} },
    figures: figuresFor(one),
    views: one.views,
    publisher: { name: "Architecture Publisher", version: "0.0.0" },
  });
  return change(record);
};

/** A directory the class is staged in, as a build stages it: the class, the house tokens and the record. */
export async function stage(record, model = MODEL) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-"));
  for (const [from, to] of [
    ["src/booklet/booklet.typ", "booklet.typ"],
    ["src/overview/house.typ", "house.typ"],
    ["src/shared.json", "shared.json"],
  ])
    await fs.copyFile(path.join(root, from), path.join(dir, to));
  // The tokens are staged as the build stages them: every role resolved from its rung, never as the file states it.
  await fs.writeFile(
    path.join(dir, "house.json"),
    JSON.stringify(
      resolvedTokens(JSON.parse(await fs.readFile(path.join(root, "src/house.json"), "utf8"))),
    ),
  );
  await fs.mkdir(path.join(dir, "figures"));
  for (const view of record.views)
    if (view.figure)
      await fs.writeFile(
        path.join(dir, view.figure.file),
        svgOf(view.figure.width, view.figure.height),
      );
  await fs.writeFile(path.join(dir, "model.json"), JSON.stringify(model));
  await fs.writeFile(path.join(dir, "booklet.json"), JSON.stringify(record));
  return dir;
}

export const flags = (dir) => [
  "--root",
  dir,
  "--ignore-system-fonts",
  "--ignore-embedded-fonts",
  "--font-path",
  path.join(root, "renderers/house/supply"),
  "--font-path",
  path.join(root, "renderers/fonts/supply/noto-sans-cjk-sc"),
];

export const typeset = (dir, args) =>
  run("typst", args, { cwd: dir, timeout: 300_000, maxBuffer: 64 * 1024 * 1024 });
