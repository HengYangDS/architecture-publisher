import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { buildDelivery } from "../src/build.mjs";
import { filesOf } from "../src/names.mjs";
import { AIGW_MODEL, temporaryDirectory, writeModel } from "./fixtures/models.mjs";

// The queue item `add-the-portrait-booklet` / task 5.1: the booklet is a separate opt-in medium that writes the
// booklet PDF alongside the page and the data, leaves the plates and other media unchanged, and records the booklet
// under `booklet` in the manifest only when it was requested.

const workspace = (t) => temporaryDirectory(t, "archpub-booklet-delivery-");
const readJson = async (file) => JSON.parse(await fs.readFile(file, "utf8"));

test("a booklet-only delivery holds the booklet PDF and no edition images, and the manifest records it", async (t) => {
  const root = await workspace(t);
  const out = path.join(root, "booklet-only");
  const result = await buildDelivery(AIGW_MODEL, out, { media: ["booklet"] });
  assert.deepEqual(result.media, ["booklet"]);
  const manifest = await readJson(path.join(out, "manifest.json"));
  assert.deepEqual(manifest.media, ["booklet"]);
  // The booklet's file is named <id>-booklet.pdf as the delivery table declares.
  const { booklet: bookletFile } = filesOf(manifest.model.id);
  assert.ok(bookletFile.endsWith("-booklet.pdf"), `${bookletFile} should end with -booklet.pdf`);
  assert.ok(manifest.presentations.booklet, "manifest.presentations.booklet should be present");
  assert.equal(manifest.presentations.booklet.file, bookletFile);
  assert.ok(
    manifest.presentations.booklet.pages > 0,
    `pages should be positive, got ${manifest.presentations.booklet.pages}`,
  );
  assert.equal(typeof manifest.presentations.booklet.typst, "string");
  assert.equal(typeof manifest.presentations.booklet.house, "string");
  // The PDF is on disk.
  const stat = await fs.stat(path.join(out, bookletFile));
  assert.ok(stat.size > 0, "booklet PDF should not be empty");
  // No edition files: the directory holds only the booklet, the data files and the manifest.
  const files = (await fs.readdir(out)).sort();
  assert.ok(files.includes(bookletFile), "booklet PDF in directory");
  assert.ok(!files.some((f) => f.endsWith(".pdf") && f !== bookletFile), "no other PDFs");
  assert.ok(!files.includes("images"), "no images directory (edition not built)");
});

test("a default delivery (no --media flag) includes no booklet and the manifest has no booklet key", async (t) => {
  const root = await workspace(t);
  const out = path.join(root, "default");
  const result = await buildDelivery(AIGW_MODEL, out);
  assert.deepEqual(result.media, ["plates", "page"]);
  const manifest = await readJson(path.join(out, "manifest.json"));
  assert.deepEqual(manifest.media, ["plates", "page"]);
  assert.ok(
    !("booklet" in manifest) || manifest.presentations.booklet === null,
    "default delivery should not have a booklet",
  );
  // No booklet PDF in the directory.
  const files = await fs.readdir(out);
  assert.ok(!files.some((f) => f.endsWith("-booklet.pdf")), "no booklet PDF in a default delivery");
});

test("two booklet builds of one model are equal byte for byte, in another time zone too", async (t) => {
  const root = await workspace(t);
  const saved = { date: process.env.SOURCE_DATE_EPOCH, zone: process.env.TZ };
  // Without a checkout a build is dated by SOURCE_DATE_EPOCH: one date source makes two builds comparable.
  process.env.SOURCE_DATE_EPOCH = "1793918078";
  try {
    await buildDelivery(AIGW_MODEL, path.join(root, "first"), { media: ["booklet"] });
    // The compile reads neither the environment nor the clock: another zone changes nothing.
    process.env.TZ = "Pacific/Auckland";
    await buildDelivery(AIGW_MODEL, path.join(root, "second"), { media: ["booklet"] });
  } finally {
    for (const [name, value] of [
      ["SOURCE_DATE_EPOCH", saved.date],
      ["TZ", saved.zone],
    ]) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
  const { booklet } = filesOf((await readJson(path.join(root, "first", "manifest.json"))).model.id);
  const read = (name, file) => fs.readFile(path.join(root, name, file));
  assert.ok(
    (await read("first", booklet)).equals(await read("second", booklet)),
    "the booklet PDFs differ",
  );
  // The manifest lists the digest of every other file, so equal manifests are equal deliveries.
  assert.ok(
    (await read("first", "manifest.json")).equals(await read("second", "manifest.json")),
    "the manifests differ",
  );
});

test("the palette a work resolves is the one the booklet stages, and it draws the pages in it", async (t) => {
  const root = await workspace(t);
  const base = JSON.parse(await fs.readFile(AIGW_MODEL, "utf8"));
  const saved = process.env.SOURCE_DATE_EPOCH;
  // One date source makes the two builds comparable: the palette is then what differs between them.
  process.env.SOURCE_DATE_EPOCH = "1793918078";
  try {
    const built = [];
    for (const palette of ["indigo", "patina"]) {
      const out = path.join(root, palette);
      await buildDelivery(await writeModel(t, { ...base, palette }), out, {
        media: ["booklet"],
      });
      const manifest = await readJson(path.join(out, "manifest.json"));
      built.push({
        palette,
        house: manifest.presentations.booklet.house,
        pdf: await fs.readFile(path.join(out, manifest.presentations.booklet.file)),
      });
    }
    // The digest covers the staged tokens, so two palettes must stage different bytes.
    assert.notEqual(
      built[0].house,
      built[1].house,
      `the ${built[0].palette} and ${built[1].palette} booklets stage the same tokens`,
    );
    // And the class reads them: one palette's pages are not the other's bytes.
    assert.ok(
      !built[0].pdf.equals(built[1].pdf),
      `the ${built[0].palette} and ${built[1].palette} booklets draw the same pages`,
    );
  } finally {
    if (saved === undefined) delete process.env.SOURCE_DATE_EPOCH;
    else process.env.SOURCE_DATE_EPOCH = saved;
  }
});
