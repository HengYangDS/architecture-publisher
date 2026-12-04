import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { bookletRecord } from "../../src/booklet/record.mjs";

/**
 * A booklet's work as the tests stage it: two views, the first showing seven parts and the second two, each view's
 * figure carrying one card per part; the class, the house tokens and the record in a directory of the work's own,
 * and the document's page facts read back through the labels it sets.
 */

const run = promisify(execFile);
export const root = path.resolve(import.meta.dirname, "../..");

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
export const MODEL = Object.freeze({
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

/** The figures' cards for every part each view holds; the record refuses a figure that leaves one out. */
const figuresFor = () =>
  new Map(
    MODEL.views.map((view) => [
      view.id,
      {
        file: `figures/${view.id}.svg`,
        width: 800,
        height: 600,
        cards: view.members.map((id, at) => ({ id, x: 40, y: at * 70, w: 240, h: 60 })),
      },
    ]),
  );

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect x="40" y="40" width="720" height="520" fill="#e8e8e8" stroke="#333"/></svg>';

/** The booklet's record, with a change applied to it: each call builds its own, and no word of it is frozen deep. */
export const recordOf = (change = (record) => record) => {
  const model = structuredClone(MODEL);
  const record = bookletRecord({
    model,
    data: { pin: {} },
    figures: figuresFor(),
    views: model.views,
    publisher: { name: "Architecture Publisher", version: "0.0.0" },
  });
  return change(record);
};

/** A directory the class is staged in, as a build stages it: the class, the house tokens and the record. */
export async function stage(record) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-"));
  for (const [from, to] of [
    ["src/booklet/booklet.typ", "booklet.typ"],
    ["src/overview/house.typ", "house.typ"],
    ["src/shared.json", "shared.json"],
    ["src/house.json", "house.json"],
  ])
    await fs.copyFile(path.join(root, from), path.join(dir, to));
  await fs.mkdir(path.join(dir, "figures"));
  for (const view of record.views)
    if (view.figure) await fs.writeFile(path.join(dir, view.figure.file), SVG);
  await fs.writeFile(path.join(dir, "model.json"), JSON.stringify(MODEL));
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
