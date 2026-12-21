import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { near } from "../src/cli/facts.mjs";
import { runCli } from "../src/cli/run.mjs";
import { reportLines } from "./fixtures/report-lines.mjs";
import { migrateModel } from "../src/importers/model.mjs";
import { validateModel } from "../src/model/load.mjs";
import { bindSources } from "../src/sources/bind.mjs";
import { minimalModel, temporaryDirectory, writeModel } from "./fixtures/models.mjs";
import { repository } from "./fixtures/repository.mjs";

/** A version 1 model: a source catalog that components and relations cite by id. */
const catalogModel = (extra = {}) =>
  minimalModel({
    version: 1,
    sources: {
      main: { path: "src/main.mjs", sha256: "0".repeat(64) },
      readme: { path: "README.md", note: "The entry for readers." },
    },
    components: [
      { id: "a", label: "Alpha", sources: ["main", "readme"], status: "implemented" },
      { id: "b", label: "Beta", sources: ["readme"] },
      { id: "c", label: "Gamma" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", sources: ["main", "main"] }],
    ...extra,
  });

test("a catalog model becomes one whose components claim the files they cited", async (t) => {
  const { model, moved } = await migrateModel(await writeModel(t, catalogModel()));
  assert.deepEqual(model, {
    format: "architecture-publisher.model",
    version: 5,
    id: "minimal",
    title: "Minimal",
    question: "What is minimal?",
    components: [
      { id: "a", label: "Alpha", files: ["src/main.mjs", "README.md"], status: "implemented" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/main.mjs"] }],
  });
  // A file two components cited stays with the first; the second is named.
  assert.deepEqual(moved, [{ path: "README.md", owner: "a", components: ["b"] }]);
  assert.equal(validateModel(model).components[0].files.length, 2);
});

test("a migrated model owns at its revision the files it cited", async (t) => {
  const { root, revision } = await repository(t);
  const { model } = await migrateModel(
    await writeModel(t, catalogModel({ repository: { name: "fixture", revision } })),
  );
  const binding = bindSources(validateModel(model), root);
  assert.deepEqual(
    binding.records.map(({ path: file, owner, relations }) => [file, owner, relations]),
    [
      ["README.md", "a", []],
      ["src/main.mjs", "a", ["a-b"]],
    ],
  );
  assert.deepEqual(binding.owned.get("a"), ["src/main.mjs", "README.md"]);
});

test("only a version 1 model whose sources resolve is migrated", async (t) => {
  await assert.rejects(migrateModel(await writeModel(t, minimalModel())), {
    code: "migrate_version_unsupported",
  });
  await assert.rejects(
    migrateModel(
      await writeModel(
        t,
        catalogModel({ components: [{ id: "a", label: "A", sources: ["gone"] }] }),
      ),
    ),
    (error) =>
      error.code === "migrate_source_unknown" &&
      error.problems[0].path === "/components/0/sources/0",
  );
});

test("a version 2 model becomes version 5, its attribution replaced by declared editors", async (t) => {
  const plain = await migrateModel(await writeModel(t, minimalModel({ version: 2, scope: "All" })));
  assert.deepEqual(plain.model, minimalModel({ scope: "All" }));
  const credited = await migrateModel(
    await writeModel(
      t,
      minimalModel({ version: 2, attribution: "the team", editors: [{ name: "Yang HENG" }] }),
    ),
  );
  assert.equal("attribution" in credited.model, false);
  assert.deepEqual(credited.model.editors, [{ name: "Yang HENG" }]);
});

test("a version 3 model's palette moves to its style file, its oldest band's colour stated", async (t) => {
  const palette = {
    ground: "#f6f1f1",
    ink: "#312124",
    dye: ["#e2c5cf", "#b38294", "#76475c"],
  };
  const {
    model: migrated,
    stated,
    style,
  } = await migrateModel(await writeModel(t, minimalModel({ version: 3, edition: { palette } })));
  assert.equal(migrated.version, 5);
  assert.equal("edition" in migrated, false);
  assert.equal("palette" in migrated, false);
  assert.equal(migrated.style, "style.json");
  // One step on along the model's own ramp, each channel no darker than the ink: 0x39, 0x21, 0x24.
  assert.deepEqual(style.palette, { ...palette, dye: [...palette.dye, "#392124"] });
  assert.deepEqual(stated, [{ path: "/style/palette/dye/3", colour: "#392124" }]);
  // A palette named by one of the house's own keeps its name and states nothing.
  const own = await migrateModel(
    await writeModel(t, minimalModel({ version: 3, edition: { palette: "persimmon" } })),
  );
  assert.equal(own.style.palette, "persimmon");
  assert.deepEqual(own.stated, []);
});

test("an attribution without declared editors is refused and nothing is written", async (t) => {
  const input = await writeModel(t, minimalModel({ version: 2, attribution: "the team" }));
  await assert.rejects(
    migrateModel(input),
    (error) =>
      error.code === "attribution_not_migrated" &&
      /"the team"/u.test(error.message) &&
      error.problems[0].path === "/attribution",
  );
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "model.json");
  assert.equal((await runCli(["migrate", input, "--out", out])).exitCode, 1);
  await assert.rejects(fs.access(out));
});

test("migrate writes a new file and refuses one that exists", async (t) => {
  const input = await writeModel(t, catalogModel());
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "model.json");
  const written = await runCli(["migrate", input, "--out", out]);
  assert.equal(written.exitCode, 0);
  assert.deepEqual(reportLines(written.output), [
    ["title", `archpub migrate · ${input}`],
    ["heading", "Model"],
    ["passed", "Claims", "components claim 2 files"],
    ["passed", "Citations", "relations cite 1 file"],
    ["passed", "File", near(out)],
    ["noted", "Kept with a", "README.md, no longer cited by b"],
    ["closing", `Next: archpub check ${near(out)}`],
  ]);
  assert.equal(JSON.parse(await fs.readFile(out, "utf8")).version, 5);
  await fs.writeFile(out, "kept\n");
  const refused = await runCli(["migrate", input, "--out", out, "--json"]);
  assert.equal(refused.exitCode, 1);
  assert.equal(JSON.parse(refused.output).code, "migrate_output_exists");
  assert.equal(await fs.readFile(out, "utf8"), "kept\n");
  assert.equal((await runCli(["migrate", input])).exitCode, 2);
});

test("the migrate command writes the style file beside the model and reports it", async (t) => {
  const model = minimalModel({
    version: 3,
    edition: {
      palette: { ground: "#f6f1f1", ink: "#312124", dye: ["#e2c5cf", "#b38294", "#76475c"] },
    },
  });
  const input = await writeModel(t, model);
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "model.json");
  const written = await runCli(["migrate", input, "--out", out]);
  assert.equal(written.exitCode, 0);
  // The report names the file it wrote and the dye step the model did not state, as `result.stated` gives it.
  const lines = reportLines(written.output);
  assert.ok(
    lines.some(
      ([kind, label, fact]) =>
        kind === "noted" &&
        label === "Oldest dye step" &&
        fact.startsWith("#392124, the fourth band's colour"),
    ),
    written.output,
  );
  assert.ok(
    lines.some(([kind, label]) => kind === "passed" && label === "Style"),
    written.output,
  );
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(directory, "style.json"), "utf8")), {
    $schema: "https://architecture-publisher.local/schemas/style.json",
    palette: {
      ground: "#f6f1f1",
      ink: "#312124",
      dye: ["#e2c5cf", "#b38294", "#76475c", "#392124"],
    },
  });
  assert.equal(JSON.parse(await fs.readFile(out, "utf8")).style, "style.json");
});

test("migrate writes a version 4 model's look and its kind's icons beside it", async (t) => {
  const model = minimalModel({
    version: 4,
    palette: "persimmon",
    kinds: { store: { label: "Store", category: "database", icon: "database" } },
    components: [
      { id: "a", label: "Alpha", kind: "store" },
      { id: "b", label: "Beta" },
    ],
  });
  const input = await writeModel(t, model);
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "model.json");
  const written = await runCli(["migrate", input, "--out", out]);
  assert.equal(written.exitCode, 0);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(directory, "style.json"), "utf8")), {
    $schema: "https://architecture-publisher.local/schemas/style.json",
    palette: "persimmon",
    kinds: { store: { icon: "database" } },
  });
  assert.equal(JSON.parse(await fs.readFile(out, "utf8")).style, "style.json");
});

test("migrate refuses to write the model where the style file goes, and writes nothing", async (t) => {
  const input = await writeModel(t, minimalModel({ version: 4, palette: "soot" }));
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "style.json");
  const refused = await runCli(["migrate", input, "--out", out, "--json"]);
  assert.equal(refused.exitCode, 1);
  assert.equal(JSON.parse(refused.output).code, "migrate_output_exists");
  await assert.rejects(fs.access(out));
});

test("a version 4 model with no look of its own is written without a style file", async (t) => {
  const { model, style } = await migrateModel(await writeModel(t, minimalModel({ version: 4 })));
  assert.equal(model.version, 5);
  assert.equal(model.style, undefined);
  assert.equal(style, null);
});

test("a version 4 model's look is written as style.json, which it names", async (t) => {
  const model = minimalModel({
    version: 4,
    palette: "persimmon",
    style: "register",
    kinds: { store: { label: "Store", category: "database", icon: "database" } },
    components: [
      { id: "a", label: "Alpha", kind: "store" },
      { id: "b", label: "Beta" },
    ],
  });
  const { model: written, style } = await migrateModel(await writeModel(t, model));
  assert.equal(written.version, 5);
  assert.equal(written.style, "style.json");
  assert.equal("palette" in written, false);
  assert.deepEqual(style, {
    palette: "persimmon",
    house: "register",
    kinds: { store: { icon: "database" } },
  });
  // The pair validates, and what the model drew before it draws now: its palette, its page style and its kind's icon.
  const loaded = validateModel(written, {
    styleFile: { path: "style.json", sha256: null, parsed: style },
  });
  assert.equal(loaded.palette, "persimmon");
  assert.equal(loaded.style, "register");
  assert.deepEqual(loaded.kinds[0], {
    id: "store",
    label: "Store",
    category: "database",
    icon: "database",
    letter: null,
  });
});

test("migration refuses an existing style.json and writes nothing", async (t) => {
  const input = await writeModel(t, minimalModel({ version: 4, palette: "soot" }));
  const directory = await temporaryDirectory(t, "archpub-migrate-");
  const out = path.join(directory, "model.json");
  const styleFile = path.join(directory, "style.json");
  await fs.writeFile(styleFile, "{}\n");
  const refused = await runCli(["migrate", input, "--out", out, "--json"]);
  assert.equal(refused.exitCode, 1);
  assert.equal(JSON.parse(refused.output).code, "migrate_style_exists");
  await assert.rejects(fs.access(out));
  assert.equal(await fs.readFile(styleFile, "utf8"), "{}\n");
});
