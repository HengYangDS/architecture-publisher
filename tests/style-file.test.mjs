import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { minimalModel, problemsOf, temporaryDirectory } from "./fixtures/models.mjs";

test("a style file is read with the model, bounded and digested", async (t) => {
  const directory = await temporaryDirectory(t);
  const file = path.join(directory, "model.json");
  const style = path.join(directory, "style.json");
  await fs.writeFile(file, JSON.stringify(minimalModel({ style: "style.json" })));
  const look = `${JSON.stringify({ palette: "soot" }, null, 2)}\n`;
  await fs.writeFile(style, look);
  const loaded = await loadModel(file);
  assert.equal(loaded.model.palette, "soot");
  assert.deepEqual(loaded.model.styleFile, {
    path: "style.json",
    sha256: createHash("sha256").update(Buffer.from(look)).digest("hex"),
  });
  const named = (code) => (error) => error.code === code && error.message.includes("style.json");
  await fs.rm(style);
  await assert.rejects(loadModel(file), named("style_unreadable"));
  await fs.writeFile(style, "{ not json");
  await assert.rejects(loadModel(file), named("style_json_invalid"));
  await fs.writeFile(style, " ".repeat(4 * 1024 * 1024 + 1));
  await assert.rejects(loadModel(file), named("style_too_large"));
});

test("the models of a work's languages share one style file one directory above", async (t) => {
  const work = await temporaryDirectory(t);
  await fs.writeFile(
    path.join(work, "style.json"),
    JSON.stringify({ house: "register", palette: "soot" }),
  );
  const models = [];
  for (const language of ["en", "zh"]) {
    await fs.mkdir(path.join(work, language));
    const file = path.join(work, language, "model.json");
    await fs.writeFile(file, JSON.stringify(minimalModel({ style: "../style.json" })));
    models.push((await loadModel(file)).model);
  }
  for (const model of models) {
    assert.equal(model.style, "register");
    assert.equal(model.palette, "soot");
    assert.equal(model.styleFile.path, "../style.json");
  }
  assert.equal(models[0].styleFile.sha256, models[1].styleFile.sha256);
});

test("a style path leaves the work, or names another format, and is refused at /style", () => {
  for (const style of [
    "../../style.json",
    "style.yaml",
    "/style.json",
    "./style.json",
    "docs/style.json",
    5,
  ])
    assert.deepEqual(problemsOf(minimalModel({ style })), ["model_style_invalid /style"]);
});

test("a style file's content is an object, and a kind may name a letter", () => {
  const model = minimalModel({ style: "style.json", kinds: { service: { label: "service" } } });
  // A file whose content is `null` is refused as any other content that is not an object.
  assert.deepEqual(
    problemsOf(model, { styleFile: { path: "style.json", sha256: null, parsed: null } }),
    ["model_object_required /style"],
  );
  const lettered = validateModel(
    minimalModel({
      style: "style.json",
      kinds: { service: { label: "service" } },
      components: [
        { id: "a", label: "Alpha", kind: "service" },
        { id: "b", label: "Beta" },
      ],
    }),
    {
      styleFile: {
        path: "style.json",
        sha256: null,
        parsed: { kinds: { service: { letter: "S" } } },
      },
    },
  );
  assert.equal(lettered.kinds[0].letter, "S");
  assert.deepEqual(
    problemsOf(model, {
      styleFile: {
        path: "style.json",
        sha256: null,
        parsed: { kinds: { service: { letter: "s" } } },
      },
    }),
    ["model_style_invalid /style/kinds/service/letter"],
  );
  // A path longer than the schema's bound is refused as any other value that is not a style path.
  assert.deepEqual(problemsOf(minimalModel({ style: `${"a".repeat(1020)}.json` })), [
    "model_style_invalid /style",
  ]);
});

test("a style file that names a palette and no page style takes the house's first", () => {
  const model = validateModel(minimalModel({ style: "style.json" }), {
    styleFile: { path: "style.json", sha256: null, parsed: { palette: "soot" } },
  });
  assert.equal(model.style, "register");
  assert.equal(model.palette, "soot");
});

test("a style file names only the kinds the model declares, and an icon the artwork holds", () => {
  const model = minimalModel({
    style: "style.json",
    kinds: { service: { label: "service" }, store: { label: "store", category: "database" } },
  });
  const look = (kinds, icon) => ({
    styleFile: { path: "style.json", sha256: null, parsed: { kinds } },
    ...(icon ? { icon } : {}),
  });
  assert.deepEqual(problemsOf(model, look({ servcie: { icon: "server" } })), [
    "style_kind_unknown /style/kinds/servcie",
  ]);
  assert.throws(
    () => validateModel(model, look({ servcie: { icon: "server" } })),
    ({ problems }) =>
      problems[0].message === "names no kind the model declares: service, store in style.json" &&
      problems[0].path === "/style/kinds/servcie",
  );
  assert.deepEqual(
    problemsOf(
      model,
      look({ store: { icon: "no-such-icon" } }, (name) => name === "database"),
    ),
    ["model_icon_unknown /style/kinds/store/icon"],
  );
  assert.throws(
    () =>
      validateModel(
        model,
        look({ store: { icon: "no-such-icon" } }, (name) => name === "database"),
      ),
    ({ problems }) =>
      problems[0].message === "names no icon in the bundled Lucide artwork in style.json",
  );
  assert.deepEqual(problemsOf(model, look({ store: { glyph: "box" } })), [
    "model_field_unknown /style/kinds/store/glyph",
  ]);
});
