import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { parsedGuide } from "../src/map/guide-parse.mjs";
import { platesFacts } from "../src/facts/plates.mjs";
import { archifyIds } from "../src/map/archify.mjs";
import { pinnedEdition } from "../src/projection.mjs";
import { bindSources } from "../src/sources/bind.mjs";
import { groupedWork } from "./fixtures/pinned-face.mjs";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** A guide beside a model: a draft that cites the checkout's read-me, and one diagram whose nodes cite files. */
const DRAFT = Buffer.from(
  [
    "# How does a request reach its store? {#guide}",
    "",
    "It passes the gate.[](source:readme)",
    "",
    "@meta locale=en",
    '@source readme title="Read me" path="README.md" lines=1:1',
    "",
    "## Which parts take part? {#p-parts}",
    "",
    "@diagram architecture id=parts-map source=parts.architecture.json",
    "",
    "- component `ghost`: a part the model lacks",
    "",
  ].join("\n"),
);

test("a pinned plates gathered before typesetting carries no page, and a face that lacks a relation refuses it", async () => {
  const work = await groupedWork();
  const binding = bindSources(work.model, null);
  const held = (plates) => ({
    loaded: { content: Buffer.from("{}"), sha256: "0".repeat(64), bytes: 2 },
    model: work.model,
    binding,
    facts: platesFacts(work.model, binding, null),
    views: work.views,
    plates,
    styleRecord: {},
    media: ["plates"],
    overview: null,
    guide: null,
    publisher: "0.0.0",
  });
  const whole = pinnedEdition(held(work.plates), [960]);
  // Nothing was typeset: no face carries a page.
  assert.deepEqual(
    whole.data.plates.map((plate) => "page" in plate),
    [false, false],
  );
  assert.deepEqual(
    pinnedEdition(held(work.plates), [960], [{ number: 2, page: 4 }]).data.plates[1].page,
    4,
  );
  // The drawing's report loses every stretch of one relation: the build is refused, and names the plate.
  const [first, ...rest] = work.plates;
  const victim = first.report.paths[0].relations[0].id;
  const paths = first.report.paths.filter(
    ({ relations }) => !relations.some(({ id }) => id === victim),
  );
  assert.throws(
    () => pinnedEdition(held([{ ...first, report: { ...first.report, paths } }, ...rest]), [960]),
    (error) => error.code === "data_face_differs" && error.problems[0].path === "/plates/1",
  );
  // An overview's page has images and no face; a file of the guide that holds no document is passed over. The
  // guide carries its draft's text and Archify's parse of it, as `guideOf` gives them.
  const guide = {
    text: DRAFT.toString("utf8"),
    document: await parsedGuide(DRAFT.toString("utf8")),
    entries: [
      { name: "guide.archify.md", bytes: DRAFT, sha256: sha256(DRAFT) },
      { name: "empty.json", bytes: Buffer.from("null"), sha256: sha256("null") },
    ],
    citations: [],
    read: new Map(),
  };
  const statement = {
    claim: "A claim.",
    lead: "A lead.",
    course: { steps: [{ id: "a", label: "A" }] },
  };
  const model = { ...work.model, overview: statement, guide: "guide/guide.archify.md" };
  const { data, reader } = pinnedEdition(
    { ...held(work.plates), model, overview: { statement: "5".repeat(64) }, guide },
    [3840, 960],
  );
  assert.deepEqual(data.overview, {
    statement: "5".repeat(64),
    images: [
      { width: 3840, file: "images/00-overview.png" },
      { width: 960, file: "images/00-overview-960.png" },
    ],
    face: false,
  });
  assert.deepEqual(data.guide.figures, {
    state: "unverified",
    nodes: [],
    connections: [],
    unmatched: { nodes: [], connections: [] },
  });
  // The reader file ends with the guide as prose, not its draft: its answer and a footnote, no line of its syntax.
  const read = reader.toString("utf8");
  assert.ok(read.includes("It passes the gate. [^1]"), read.slice(-600));
  assert.ok(!read.includes("@meta") && !read.includes("{#guide}") && !read.includes("](source:"));
  // The page the publisher generates is held to the data by what its diagrams' documents draw.
  const drawing = (view, extra = {}) => {
    const nodes = archifyIds(view.components.map(({ id }) => id));
    const lines = archifyIds(view.relations.map(({ id }) => id));
    const components = [...nodes.values()].map((id) => ({ id }));
    const connections = [...lines.values()].map((id) => ({ id }));
    return { view: view.id, nodes, document: { components, connections, ...extra } };
  };
  const paged = (page) => pinnedEdition({ ...held(work.plates), page }, [960]);
  assert.doesNotThrow(() => paged({ diagrams: work.views.map((view) => drawing(view)) }));
  for (const extra of [{ components: [{ id: "stranger" }] }, { connections: [{ id: "stranger" }] }])
    assert.throws(
      () => paged({ diagrams: [drawing(work.views[0], extra)] }),
      (error) =>
        error.code === "projection_fact_unknown" &&
        error.problems.length === 1 &&
        error.problems[0].message.includes("`stranger`"),
    );
  // A guide is its author's document: its figures are matched and listed, and never held to the model's ids.
  assert.doesNotThrow(() => paged({ kind: "guide" }));
});
