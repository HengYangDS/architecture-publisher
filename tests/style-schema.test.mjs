// The style file's schema: its enumerations are written from the house's tables by the reference writer, so that the
// page styles and the built-in palettes are stated once (src/house.json), and a table changed without the schema
// written again is refused as drift.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { tree, writer } from "./fixtures/references-writer.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");

test("the style schema enumerates the house's page styles and palettes, in the house's order", async () => {
  const house = JSON.parse(await fs.readFile(path.join(ROOT, "src/house.json"), "utf8"));
  const schema = JSON.parse(
    await fs.readFile(path.join(ROOT, "src/model/style.schema.json"), "utf8"),
  );
  assert.deepEqual(schema.properties.house.enum, Object.keys(house.styles));
  assert.equal(schema.properties.house.default, Object.keys(house.styles)[0]);
  assert.deepEqual(schema.properties.palette.oneOf[0].enum, Object.keys(house.palettes));
});

test("a page style removed from the house file is drift until the style schema is written again", async (t) => {
  const dir = await tree();
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  assert.equal((await writer("--check", dir)).code, 0);
  const file = path.join(dir, "src/house.json");
  const house = JSON.parse(await fs.readFile(file, "utf8"));
  const removed = Object.keys(house.styles)[0];
  delete house.styles[removed];
  await fs.writeFile(file, JSON.stringify(house, null, 2));
  const drifted = await writer("--check", dir);
  assert.notEqual(drifted.code, 0);
  assert.match(drifted.stderr, /src\/model\/style\.schema\.json/u);
  assert.equal((await writer("--write", dir)).code, 0);
  const written = JSON.parse(
    await fs.readFile(path.join(dir, "src/model/style.schema.json"), "utf8"),
  );
  assert.deepEqual(written.properties.house.enum, Object.keys(house.styles));
  assert.equal((await writer("--check", dir)).code, 0);
});
