import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { loadModel, validateModel } from "../src/model/load.mjs";
import {
  AIGW_MODEL,
  minimalModel,
  problemsOf,
  temporaryDirectory,
  writeModel,
} from "./fixtures/models.mjs";

test("a minimal model normalizes with defaults", () => {
  const model = validateModel(minimalModel());
  assert.equal(model.summary, null);
  assert.deepEqual(model.limits, []);
  assert.equal(model.repository, null);
  assert.deepEqual(model.kinds, []);
  assert.deepEqual(model.components[0], {
    id: "a",
    label: "Alpha",
    details: [],
    status: null,
    files: [],
    kind: null,
  });
  assert.equal(model.views, null);
  assert.equal(model.palette, null);
  // A model that names no style file takes the house's first page style and records no file.
  assert.equal(model.style, "register");
  assert.equal(model.styleFile, null);
  assert.ok(Object.isFrozen(model.components[0]));
});

test("kinds keep declared order, then first appearance, with default categories", () => {
  const model = validateModel(
    minimalModel({
      kinds: {
        store: { label: "Store", category: "database" },
        unused: { label: "Unused" },
      },
      components: [
        { id: "a", label: "Alpha", kind: "service" },
        { id: "b", label: "Beta", kind: "store", details: { owns: ["x", "y"], role: "z" } },
      ],
    }),
  );
  // A kind keeps the design letter it states, and takes null where it states none: a drawing sheet letters a part by
  // its kind first and by the kind's category after.
  assert.deepEqual(model.kinds, [
    { id: "store", label: "Store", category: "database", icon: null, letter: null },
    { id: "service", label: "service", category: "backend", icon: null, letter: null },
  ]);
  assert.deepEqual(model.components[1].details, [
    ["owns", ["x", "y"]],
    ["role", ["z"]],
  ]);
});

test("every problem is reported with its path in one refusal", () => {
  const problems = problemsOf(
    minimalModel({
      extra: true,
      components: [
        { id: "a", label: "Alpha" },
        { id: "a", label: " " },
      ],
      relations: [
        { id: "r", from: "a", to: "missing", label: "calls" },
        { id: "s", from: "a", to: "a", label: "loops" },
      ],
    }),
  );
  assert.deepEqual(problems, [
    "model_field_unknown /extra",
    "model_text_invalid /components/1/label",
    "model_id_duplicate /components/1/id",
    "model_endpoint_unknown /relations/0/to",
    "model_relation_self /relations/1",
  ]);
});

test("top-level fields, repository and limits are validated", () => {
  const problems = problemsOf({
    ...minimalModel(),
    format: "other",
    version: 5,
    id: "Bad Id",
    limits: "none",
    repository: { name: "x", revision: "abc", extra: 1 },
  });
  assert.deepEqual(problems, [
    "model_format_unsupported /format",
    "model_id_invalid /id",
    "model_limits_invalid /limits",
    "model_field_unknown /repository/extra",
    "model_revision_invalid /repository/revision",
  ]);
  assert.deepEqual(problemsOf([]), ["model_object_required "]);
  assert.deepEqual(problemsOf(minimalModel({ limits: ["ok", ""] })), [
    "model_text_invalid /limits/1",
  ]);
  // A model's id names its directory when it is published, on any file system.
  for (const id of ["con", "nul.json", "lpt1", "shop."])
    assert.deepEqual(problemsOf(minimalModel({ id })), ["model_id_unportable /id"], id);
  for (const id of ["console", "auxiliary", "com", "shop.v2"])
    assert.equal(validateModel(minimalModel({ id })).id, id);
});

test("kinds, details, statuses and references are validated", () => {
  const problems = problemsOf(
    minimalModel({
      kinds: { k: { category: "planet", icon: "no-such-icon", size: 1 }, "Bad Kind": {} },
      components: [
        {
          id: "a",
          label: "Alpha",
          kind: "k",
          details: { 12: "x", ok: [] },
          status: "gone",
        },
        { id: "b", label: "Beta", details: "flat" },
      ],
      relations: { not: "a list" },
    }),
    { icon: (name) => name === "database" },
  );
  assert.deepEqual(problems, [
    "model_field_unknown /kinds/k/icon",
    "model_field_unknown /kinds/k/size",
    "model_category_invalid /kinds/k/category",
    "model_id_invalid /kinds/Bad Kind",
    "model_detail_name_invalid /components/0/details/12",
    "model_detail_invalid /components/0/details/ok",
    "model_status_invalid /components/0/status",
    "model_details_invalid /components/1/details",
    "model_list_invalid /relations",
  ]);
  assert.deepEqual(problemsOf(minimalModel({ kinds: [] })), ["model_object_required /kinds"]);
  assert.deepEqual(problemsOf(minimalModel({ components: [], relations: [] })), [
    "model_list_invalid /components",
  ]);
});

test("components claim files by path and relations cite files", () => {
  const model = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "Alpha", files: ["src/model/", "README.md"] },
        { id: "b", label: "Beta" },
      ],
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/model/load.mjs"] }],
    }),
  );
  assert.deepEqual(model.components[0].files, ["src/model/", "README.md"]);
  assert.deepEqual(model.components[1].files, []);
  assert.deepEqual(model.relations[0].files, ["src/model/load.mjs"]);
  assert.equal("sources" in model, false);
  assert.deepEqual(
    problemsOf(
      minimalModel({
        components: [
          {
            id: "a",
            label: "Alpha",
            files: ["src/model/", "src/*.mjs", "../up", "src/model/", "a//b"],
          },
          { id: "b", label: "Beta", files: ["src/model/", 3] },
        ],
        relations: [
          {
            id: "a-b",
            from: "a",
            to: "b",
            label: "calls",
            files: ["src/model/", "x.mjs", "x.mjs", "src/[ab].mjs"],
          },
        ],
      }),
    ),
    [
      "model_file_glob /components/0/files/1",
      "model_file_path_invalid /components/0/files/2",
      "model_file_duplicate /components/0/files/3",
      "model_file_path_invalid /components/0/files/4",
      "model_file_claimed_twice /components/1/files/0",
      "model_file_path_invalid /components/1/files/1",
      "model_relation_file_directory /relations/0/files/0",
      "model_file_duplicate /relations/0/files/2",
      "model_file_glob /relations/0/files/3",
    ],
  );
  assert.deepEqual(
    problemsOf(
      minimalModel({
        components: [
          { id: "a", label: "Alpha", files: "src/" },
          { id: "b", label: "Beta", sources: ["s"] },
        ],
      }),
    ),
    ["model_files_invalid /components/0/files", "model_field_unknown /components/1/sources"],
  );
});

test("a version 1 model is refused with the command that converts it", () => {
  for (const model of [minimalModel({ version: 1 }), minimalModel({ version: 1, sources: {} })]) {
    assert.throws(
      () => validateModel(model),
      (error) =>
        error.code === "model_invalid" &&
        error.problems.length === 1 &&
        error.problems[0].code === "model_version_unsupported" &&
        error.problems[0].path === "/version" &&
        error.problems[0].message.includes("archpub migrate"),
    );
  }
});

test("groups may not overlap or reuse component ids", () => {
  const problems = problemsOf(
    minimalModel({
      groups: [
        { id: "g", label: "G", members: ["a"] },
        { id: "a", label: "H", members: ["a", "missing"] },
        { id: "e", label: "E", members: [] },
        "bad",
      ],
    }),
  );
  assert.deepEqual(problems, [
    "model_group_id_conflict /groups/1/id",
    "model_reference_unknown /groups/1/members/1",
    "model_group_overlap /groups/1/members/0",
    "model_references_invalid /groups/2/members",
    "model_object_required /groups/3",
  ]);
});

test("a view names a group as one part only where the group holds two members and the view does not also draw them", () => {
  const problems = problemsOf(
    minimalModel({
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
        { id: "c", label: "Gamma" },
      ],
      groups: [
        { id: "g", label: "G", members: ["a", "b"] },
        { id: "s", label: "S", members: ["c"] },
      ],
      views: [
        { id: "v1", title: "V1", members: ["g", "c"] },
        { id: "v2", title: "V2", members: ["s", "a"] },
        { id: "v3", title: "V3", members: ["g", "a", "c"] },
        { id: "v4", title: "V4", tiers: [{ id: "t", label: "T", members: ["g", "b", "c"] }] },
        { id: "v5", title: "V5", tiers: ["g", { id: "t", label: "T", members: ["g", "c"] }] },
      ],
    }),
  );
  assert.deepEqual(problems, [
    "model_view_bundle_small /views/1/members/0",
    "model_view_bundle_overlap /views/2/members/1",
    "model_view_bundle_overlap /views/3/tiers/0/members/1",
    "model_view_bundle_overlap /views/4/tiers/0",
  ]);
});

test("a coverage scope declares included paths and excluded paths with reasons", () => {
  const coverage = {
    include: ["src/", "README.md"],
    exclude: [{ path: "src/vendor/", reason: "Vendored code." }],
  };
  assert.deepEqual(validateModel(minimalModel({ coverage })).coverage, coverage);
  assert.equal(validateModel(minimalModel()).coverage, null);
  assert.deepEqual(validateModel(minimalModel({ coverage: {} })).coverage, {
    include: null,
    exclude: [],
  });
  assert.deepEqual(
    problemsOf(
      minimalModel({
        coverage: {
          include: ["src/", "/etc/", "src/", "a//b/"],
          exclude: [{ path: "src/vendor/" }, { path: "../up/", reason: "Up." }, "src/"],
          scope: "all",
        },
      }),
    ),
    [
      "model_field_unknown /coverage/scope",
      "model_coverage_path_invalid /coverage/include/1",
      "model_coverage_path_duplicate /coverage/include/2",
      "model_coverage_path_invalid /coverage/include/3",
      "model_field_required /coverage/exclude/0/reason",
      "model_coverage_path_invalid /coverage/exclude/1/path",
      "model_object_required /coverage/exclude/2",
    ],
  );
  assert.deepEqual(problemsOf(minimalModel({ coverage: { include: [] } })), [
    "model_coverage_invalid /coverage/include",
  ]);
});

test("a coverage scope that is not an object, or an exclusion list that is not a list, is refused once", () => {
  // The scope is read only where it is an object and its exclusions only where they are a list: each stops the
  // reading there, so the model is refused with that one problem rather than one for every path beside it.
  assert.deepEqual(problemsOf(minimalModel({ coverage: "all" })), [
    "model_object_required /coverage",
  ]);
  assert.deepEqual(problemsOf(minimalModel({ coverage: { exclude: "src/" } })), [
    "model_coverage_invalid /coverage/exclude",
  ]);
});

test("a coverage path may be a glob within the repository", () => {
  const coverage = {
    include: ["internal/", "cmd/**/*.go"],
    exclude: [
      { path: "**/*_test.go", reason: "Tests beside the code." },
      { path: "src/gen-?/[ab]*", reason: "Generated output." },
    ],
  };
  assert.deepEqual(validateModel(minimalModel({ coverage })).coverage, coverage);
  assert.deepEqual(
    problemsOf(
      minimalModel({ coverage: { include: ["/**/*.go", "../*.go", "a/**/../b/*", "**//*.go"] } }),
    ),
    [
      "model_coverage_path_invalid /coverage/include/0",
      "model_coverage_path_invalid /coverage/include/1",
      "model_coverage_path_invalid /coverage/include/2",
      "model_coverage_path_invalid /coverage/include/3",
    ],
  );
});

test("the schema states an overview as an object of blocks, and a value of another type is no overview", async () => {
  assert.equal(validateModel(minimalModel()).overview, null);
  assert.deepEqual(problemsOf(minimalModel({ overview: 3 })), ["model_object_required /overview"]);
  const schema = JSON.parse(
    await fs.readFile(new URL("../src/model/schema.json", import.meta.url), "utf8"),
  );
  assert.equal(schema.properties.overview.type, "object");
  assert.deepEqual(schema.properties.overview.required, ["claim", "lead", "course"]);
});

test("a guide names an Archify explainer draft within the model's directory", async () => {
  const guide = "guide/guide.archify.md";
  assert.equal(validateModel(minimalModel({ guide })).guide, guide);
  assert.equal(validateModel(minimalModel({ guide: "a.archify.md" })).guide, "a.archify.md");
  assert.equal(validateModel(minimalModel()).guide, null);
  for (const value of [
    "/a.archify.md",
    "../a.archify.md",
    "a/../b.archify.md",
    "guide.md",
    ".archify.md",
    "",
    3,
  ])
    assert.deepEqual(problemsOf(minimalModel({ guide: value })), ["model_guide_invalid /guide"]);
  const schema = JSON.parse(
    await fs.readFile(new URL("../src/model/schema.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(schema.properties.guide.allOf, [
    { $ref: "#/$defs/path" },
    { pattern: "[^/]\\.archify\\.md$" },
  ]);
});

test("model files are read, bounded and digested", async (t) => {
  const loaded = await loadModel(AIGW_MODEL);
  assert.equal(loaded.model.id, "aigw-client-projection");
  assert.match(loaded.sha256, /^[0-9a-f]{64}$/u);
  assert.equal(loaded.bytes, (await fs.stat(AIGW_MODEL)).size);
  await assert.rejects(loadModel(path.join(await temporaryDirectory(t), "absent.json")), {
    code: "model_unreadable",
  });
  await assert.rejects(loadModel(await writeModel(t, "{ not json")), {
    code: "model_json_invalid",
  });
  await assert.rejects(loadModel(await writeModel(t, " ".repeat(4 * 1024 * 1024 + 1))), {
    code: "model_too_large",
  });
});

test("editors, a licence and a browse template validate, and an attribution is refused", () => {
  const model = validateModel(
    minimalModel({
      editors: [{ name: "Yang HENG" }, { name: "A. Reader", url: "https://example.invalid/a" }],
      license: "MIT OR Apache-2.0",
      repository: {
        name: "o/r",
        revision: "a".repeat(40),
        browse: "https://github.com/o/r/blob/{revision}/{path}",
      },
    }),
  );
  assert.deepEqual(model.editors, [
    { name: "Yang HENG", url: null },
    { name: "A. Reader", url: "https://example.invalid/a" },
  ]);
  assert.equal(model.license, "MIT OR Apache-2.0");
  assert.equal(model.repository?.browse, "https://github.com/o/r/blob/{revision}/{path}");
  const refusedAt = (extra) => {
    try {
      validateModel(minimalModel(extra));
    } catch (error) {
      return /** @type {any} */ (error).problems.map(({ path: where }) => where);
    }
    return [];
  };
  assert.deepEqual(refusedAt({ attribution: "the team" }), ["/attribution"]);
  assert.deepEqual(refusedAt({ editors: [] }), ["/editors"]);
  assert.deepEqual(refusedAt({ editors: [{ url: "https://example.invalid" }] }), [
    "/editors/0/name",
  ]);
  assert.deepEqual(refusedAt({ license: "MIT and more" }), ["/license"]);
  assert.deepEqual(
    refusedAt({
      repository: { name: "r", revision: "a".repeat(40), browse: "https://x.invalid/{revision}" },
    }),
    ["/repository/browse"],
  );
  assert.deepEqual(refusedAt({ version: 2 }), ["/version"]);
});

test("a GitHub or GitLab address implies its browse template, and a declared one or another address stands", () => {
  const browse = (repository) =>
    validateModel(
      minimalModel({ repository: { name: "r", revision: "a".repeat(40), ...repository } }),
    ).repository?.browse;
  const implied = {
    "https://github.com/o/r.git": "https://github.com/o/r/blob/{revision}/{path}",
    "https://github.com/o/r/": "https://github.com/o/r/blob/{revision}/{path}",
    "https://GitHub.com/o/r": "https://github.com/o/r/blob/{revision}/{path}",
    "https://gitlab.com/g/s/r.git": "https://gitlab.com/g/s/r/-/blob/{revision}/{path}",
  };
  for (const [url, template] of Object.entries(implied))
    assert.equal(browse({ url }), template, url);
  const declared = "https://example.invalid/{revision}/{path}";
  assert.equal(browse({ url: "https://github.com/o/r.git", browse: declared }), declared);
  for (const url of [
    "https://github.com/o",
    "https://github.com/o/r/tree/main",
    "https://gitlab.com/r",
    "http://github.com/o/r",
    "git@github.com:o/r.git",
    "https://github.com:8443/o/r",
    "https://user@github.com/o/r",
    "https://github.com/o/r?tab=readme",
    "https://github.com/o/r#readme",
    "https://git.example.invalid/o/r",
    "o/r",
  ])
    assert.equal(browse({ url }), null, url);
  assert.equal(browse({}), null);
});

test("a misspelt field names the field it is nearest to", () => {
  const messageAt = (model, where) => {
    try {
      validateModel(model);
    } catch (error) {
      return error.problems.find(({ path: at }) => at === where)?.message;
    }
    assert.fail("the model was accepted");
  };
  assert.equal(
    messageAt(minimalModel({ viewz: [] }), "/viewz"),
    "is not a model field; did you mean views?",
  );
  assert.equal(
    messageAt(minimalModel({ components: [{ id: "a", labl: "Alpha" }] }), "/components/0/labl"),
    "is not a model field; did you mean label?",
  );
  assert.equal(messageAt(minimalModel({ palett: "indigo" }), "/palett"), "is not a model field");
  assert.equal(
    messageAt(minimalModel({ styles: "register" }), "/styles"),
    "is not a model field; did you mean style?",
  );
  // `mark` is near no top-level field.
  assert.equal(messageAt(minimalModel({ mark: "strip" }), "/mark"), "is not a model field");
  // Nothing in the model format is near enough to suggest.
  assert.equal(messageAt(minimalModel({ extra: true }), "/extra"), "is not a model field");
});

test("a model may name its schema for its editor", () => {
  const plain = validateModel(minimalModel());
  const referenced = validateModel(
    minimalModel({ $schema: "https://example.invalid/architecture-publisher.model.json" }),
  );
  assert.deepEqual(referenced, plain);
});
