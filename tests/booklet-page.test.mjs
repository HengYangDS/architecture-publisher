import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { bookletRecord } from "../src/booklet/record.mjs";

/**
 * The view page as the class sets it: one page a view (ASKS 150), the page's words giving way to its figure down to
 * plate-min, the trimmed page's hint naming the pages its parts stand on, and a view whose words do not fit refused
 * rather than flowed to a continuation page. The facts are read from the typeset document through the labels its
 * headings and part entries carry and the range its trimmed hint records.
 */

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, "..");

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
const recordOf = (change = (record) => record) => {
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
async function stage(record) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-booklet-page-"));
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

const flags = (dir) => [
  "--root",
  dir,
  "--ignore-system-fonts",
  "--ignore-embedded-fonts",
  "--font-path",
  path.join(root, "renderers/house/supply"),
  "--font-path",
  path.join(root, "renderers/fonts/supply/noto-sans-cjk-sc"),
];

const typeset = (dir, args) =>
  run("typst", args, { cwd: dir, timeout: 300_000, maxBuffer: 64 * 1024 * 1024 });

/** The pages the record's labels stand on, and the trimmed hints' recorded ranges, as the document states them. */
const factsOf = (record) => {
  const dict = (ids, prefix) =>
    `(${ids.map((id) => `"${id}": query(<${prefix}${id}>).first().location().page()`).join(", ")})`;
  const views = record.views.map((view) => view.id);
  const parts = record.kinds.flatMap((kind) => kind.parts.map((one) => one.id));
  const here = record.views.flatMap((view) => view.shown.map((one) => one.id));
  return (
    `(views: ${dict(views, "view-")}, parts: ${dict(parts, "part-")}, here: ${dict(here, "here-")}, ` +
    "trimmed: query(<booklet-trimmed>).map((one) => one.value))"
  );
};

test("a view is set on one page, and its trimmed hint names the pages its parts stand on", async () => {
  const record = recordOf();
  const dir = await stage(record);
  try {
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
    const { stdout } = await typeset(dir, [
      "eval",
      factsOf(record),
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const facts = JSON.parse(stdout);
    // One page a view: the views run on page by page, and every part a page first shows stands on it.
    const pages = record.views.map((view) => facts.views[view.id]);
    for (let at = 1; at < pages.length; at++)
      assert.equal(
        pages[at],
        pages[at - 1] + 1,
        `view ${record.views[at].number} starts on page ${pages[at]}, after view ${record.views[at - 1].number} stands on page ${pages[at - 1]}`,
      );
    for (const view of record.views)
      for (const shown of view.shown)
        assert.equal(
          facts.here[shown.id],
          facts.views[view.id],
          `${shown.id} is set on page ${facts.here[shown.id]}, off its view's page ${facts.views[view.id]}`,
        );
    // A page whose entries carry only their first details names where the rest stands, and the pages are the pages
    // its parts stand on in the parts chapter.
    assert.ok(facts.trimmed.length > 0, "no view trimmed, so the hint is not tried");
    for (const hint of facts.trimmed) {
      const view = record.views.find((one) => one.number === hint.view);
      const stood = view.shown.map((shown) => facts.parts[shown.id]);
      const lo = Math.min(...stood);
      const hi = Math.max(...stood);
      assert.deepEqual(
        { from: hint.from, to: hint.to, range: hint.range },
        { from: lo, to: hi, range: lo === hi ? String(lo) : `${lo}–${hi}` },
        `view ${hint.view} names pages ${hint.range}, and its parts stand on ${stood.join(", ")}`,
      );
      for (const page of stood)
        assert.ok(
          page > facts.views[view.id],
          `a part stands on page ${page}, before its view's page`,
        );
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a view whose words do not fit its page is refused, and no continuation page is set", async () => {
  const record = recordOf((one) => {
    one.views[0].summary = "A sentence that will not fit on one page. ".repeat(400);
    return one;
  });
  const dir = await stage(record);
  try {
    await assert.rejects(
      typeset(dir, [
        "compile",
        ...flags(dir),
        path.join(dir, "booklet.typ"),
        path.join(dir, "booklet.pdf"),
      ]),
      (error) => {
        assert.match(String(error.stderr), /booklet_view_overflow: view 01 /u);
        return true;
      },
    );
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
