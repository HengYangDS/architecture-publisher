import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { buildDelivery, checkModel, digestTree } from "../src/build.mjs";
import { acceptDelivery, publishDelivery } from "../src/delivery.mjs";
import { formatProblems } from "./fixtures/data-format.mjs";
import {
  BIG_BANK_MODEL,
  frontEndsModel,
  minimalModel,
  pageModel,
  temporaryDirectory,
  writeModel,
} from "./fixtures/models.mjs";
import { repository } from "./fixtures/repository.mjs";

const workspace = (t) => temporaryDirectory(t, "archpub-delivery-");
const readJson = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const INDIGO = { "zh-CN": "靛蓝", en: "Indigo" };
/** 苏芳 sappan, one of the researched traditional palettes, given as a model's own. */
const SAPPAN = {
  ground: "#f6f1f1",
  ink: "#312124",
  dye: ["#e2c5cf", "#b38294", "#76475c", "#392124"],
  accent: "#306751",
};

test("a delivery holds the plates, its images, its figures alone, the page and a manifest of their digests", async (t) => {
  const root = await workspace(t);
  const out = path.join(root, "first");
  const built = await buildDelivery(BIG_BANK_MODEL, out);
  assert.deepEqual(built.views, ["containers-tiers", "containers-automatic"]);
  const manifest = await readJson(path.join(out, "manifest.json"));
  assert.equal(manifest.format, "architecture-publisher.delivery");
  assert.equal(manifest.version, 11);
  // Without a checkout no part has a strip, which is no fallback to warn of; the palette is the default.
  const { palette, names, bands } = manifest.style;
  assert.deepEqual([palette, names, bands], ["indigo", INDIGO, null]);
  assert.ok(!("marks" in manifest.style) && !("longest" in manifest.style));
  // The plates of both views draw a wire that ends on its trunk at a joint's dot, and on the first plate two lines that cross without
  // joining, each a row no reading has tried yet; two names are wider than a card; and the declared tiers do not stand
  // at the step above the one the work takes inside its region. The build says so, and refuses nothing.
  assert.deepEqual(built.warnings, [
    {
      code: "line_row_untested",
      message:
        "Plates 01, 02 draw the pattern of a relation's line that ends on a line of the same relations, which no work has tested.",
    },
    {
      code: "line_row_untested",
      message:
        "Plates 01 draw the pattern of two lines that cross without joining, which no work has tested.",
    },
    ...[
      ["customer", "Personal Banking Customer"],
      ["mainframe", "Mainframe Banking System"],
    ].map(([id, name]) => ({
      code: "plate_name_reduced",
      path: `/components/${id}/label`,
      message:
        `Plates 01, 02 set a row of names at 10.7 pt and not at 12: "${name}" is wider than a card. ` +
        "Shorten it to set every name at one size.",
    })),
    {
      code: "plate_type_reduced",
      path: "/views/containers-tiers",
      message:
        "View containers-tiers sets the work's names at 12 pt and not at 13.3, since its rows do not stand there. " +
        'Its author could split it along its tiers: "People", "Front ends", "Back end", "Data and external systems".',
    },
  ]);
  assert.deepEqual([manifest.quality, manifest.media], ["showcase", ["plates", "page"]]);
  assert.equal(manifest.model.locale, "en");
  assert.equal(manifest.model.id, "big-bank");
  assert.equal(manifest.sources.state, "none");
  assert.deepEqual(Object.keys(manifest.supplies), [
    "fonts",
    "house",
    "opentype",
    "icons",
    "archify",
  ]);
  assert.deepEqual(
    manifest.artifacts.map(({ path: file }) => file),
    [
      "big-bank.html",
      "big-bank.pdf",
      "data/big-bank.json",
      "data/big-bank.md",
      "data/model.json",
      "figures/01-containers-tiers.png",
      "figures/01-containers-tiers.svg",
      "figures/02-containers-automatic.png",
      "figures/02-containers-automatic.svg",
      "images/01-containers-tiers.png",
      "images/02-containers-automatic.png",
    ],
  );
  assert.deepEqual(manifest.artifacts, await digestTree(out, new Set(["manifest.json"])));
  // The plates are named for the work; each plate's image and its figure set alone are named for its number and
  // view. A build that names no width draws its images 3840 px wide, and names them without the width.
  // A title page, the contents, the reading page, the two plates and the index.
  assert.deepEqual([manifest.plates.file, manifest.plates.pageCount], ["big-bank.pdf", 6]);
  assert.equal(manifest.page.file, "big-bank.html");
  // Neither of Big Bank's views has a summary: the parts' notes alone stand in the column beside each figure.
  assert.deepEqual(
    manifest.plates.pages.map(({ reading }) => reading),
    ["notes", "notes"],
  );
  assert.deepEqual(
    manifest.plates.pages.map(({ page, views, images }) => [page, views, images]),
    [
      [1, ["containers-tiers"], [{ width: 3840, file: "images/01-containers-tiers.png" }]],
      [2, ["containers-automatic"], [{ width: 3840, file: "images/02-containers-automatic.png" }]],
    ],
  );
  assert.deepEqual(
    manifest.plates.pages.map(({ figures }) => figures),
    ["01-containers-tiers", "02-containers-automatic"].map((name) => [
      { format: "png", file: `figures/${name}.png` },
      { format: "svg", file: `figures/${name}.svg` },
    ]),
  );
  assert.deepEqual(
    manifest.views.map(({ plate }) => plate),
    [1, 2],
  );
  // The first plate draws one crossing: the long-wire placement chose the first view's cards anew.
  assert.deepEqual(
    manifest.plates.pages.map(({ measures }) => measures.crossings),
    [1, 0],
  );
  for (const plate of manifest.plates.pages) {
    // Balance is recorded, not required: a plate lists each gate it misses, or none.
    assert.ok(plate.misses === undefined || plate.misses.length > 0, plate.views[0]);
  }
  assert.equal(manifest.page.quality, "showcase");
  assert.deepEqual(
    manifest.page.diagrams.map(({ view }) => view),
    ["containers-tiers", "containers-automatic"],
  );
  for (const diagram of manifest.page.diagrams) {
    assert.ok(["grid", "archify"].includes(diagram.sides), diagram.view);
    assert.ok(Array.isArray(diagram.resided), diagram.view);
    assert.ok(Array.isArray(diagram.pinned), diagram.view);
    assert.equal(diagram.metrics.corridors, 0, diagram.view);
    for (const defect of ["tangles", "joins", "hugs", "mislabels", "doubles", "labels", "crowded"])
      assert.ok(Number.isInteger(diagram.metrics[defect]), `${diagram.view} ${defect}`);
  }
  // Every Big Bank tiered candidate misreads, which map-choice covers; the
  // other view reads as drawn.
  const automatic = manifest.page.diagrams[1].metrics;
  assert.equal(automatic.tangles + automatic.joins + automatic.hugs, 0);
  assert.deepEqual(manifest.page.withheld, []);
  // The evidence the drawings leave out stands in the data, once, and no longer in the manifest.
  const data = await readJson(path.join(out, "data", "big-bank.json"));
  const customer = data.statements.components.find(({ id }) => id === "customer");
  assert.equal(customer.kind, "person");
  assert.equal(typeof customer.details, "object");
  assert.equal(data.statements.relations.length, 10);
  assert.equal("evidence" in manifest, false);
  assert.equal(built.artifacts, 11);
  // Without the checkout, the plates are dated when it is typeset; with SOURCE_DATE_EPOCH, two builds are the same
  // bytes.
  assert.equal(manifest.plates.dated, "typesetting");
  const second = path.join(root, "second");
  const third = path.join(root, "third");
  process.env.SOURCE_DATE_EPOCH = "1793918078";
  try {
    // The two are built to be compared, at a small width.
    await buildDelivery(BIG_BANK_MODEL, second, { png: [240] });
    await buildDelivery(BIG_BANK_MODEL, third, { png: [240] });
  } finally {
    delete process.env.SOURCE_DATE_EPOCH;
  }
  assert.ok(
    (await fs.readFile(path.join(second, "manifest.json"))).equals(
      await fs.readFile(path.join(third, "manifest.json")),
    ),
  );
  const rebuilt = JSON.parse(await fs.readFile(path.join(second, "manifest.json"), "utf8"));
  assert.equal(rebuilt.plates.dated, "SOURCE_DATE_EPOCH");
  await assert.rejects(buildDelivery(BIG_BANK_MODEL, out), { code: "delivery_exists" });
});

test("a model of five views delivers five plates and five page diagrams", async (t) => {
  // Each view draws the whole model, so each plate holds the same cards. The model has few cards, so each view asks
  // Archify few questions.
  const members = frontEndsModel().components.map(({ id }) => id);
  const ids = ["first", "second", "third", "fourth", "fifth"];
  const views = ids.map((id, index) => ({
    id,
    title: `View ${index + 1}`,
    question: `What does view ${index + 1} show?`,
    members,
  }));
  const out = path.join(await workspace(t), "five");
  const built = await buildDelivery(await writeModel(t, frontEndsModel({ views })), out, {
    png: [240],
  });
  assert.deepEqual(built.views, ids);
  const manifest = await readJson(path.join(out, "manifest.json"));
  assert.deepEqual(
    manifest.plates.pages.map(({ views: shown }) => shown),
    ids.map((id) => [id]),
  );
  assert.deepEqual(
    manifest.page.diagrams.map(({ view }) => view),
    ids,
  );
});

test("check reports the plan without writing and invalid models leave no partial output", async (t) => {
  const root = await workspace(t);
  const checked = await checkModel(BIG_BANK_MODEL);
  assert.equal(checked.model.id, "big-bank");
  assert.deepEqual(checked.sources, { state: "none", count: 0 });
  assert.equal(checked.views.length, 2);
  const bad = await writeModel(
    t,
    minimalModel({ relations: [{ id: "x", from: "a", to: "zz", label: "y" }] }),
  );
  await assert.rejects(buildDelivery(bad, path.join(root, "never")), { code: "model_invalid" });
  // A model no longer chooses how its parts are drawn: one that names `edition.marks` is refused as invalid.
  const strips = await writeModel(t, minimalModel({ edition: { marks: "strip" } }));
  await assert.rejects(checkModel(strips), { code: "model_invalid" });
  await assert.rejects(buildDelivery(strips, path.join(root, "never")), { code: "model_invalid" });
  assert.deepEqual(await fs.readdir(root), []);
});

test("files verified against the checkout are recorded and cited on the page at the model's revision", async (t) => {
  // The checkout has no origin remote: the page names the declared URL and revision.
  const { root: checkout, revision, git } = await repository(t);
  const url = "https://example.invalid/fixture.git";
  const { components, relations } = pageModel();
  const model = await writeModel(
    t,
    pageModel({
      repository: { name: "fixture", url, revision },
      style: "style.json",
      components: components.map((component, index) =>
        index ? component : { ...component, files: ["src/"] },
      ),
      relations: relations.map((relation, index) =>
        index ? relation : { ...relation, files: ["src/main.mjs"] },
      ),
    }),
    { palette: SAPPAN },
  );
  const out = path.join(await workspace(t), "linked");
  // The revision is tagged, so the plates name it as its release.
  git("tag", "v1.2.0");
  await buildDelivery(model, out, { repo: checkout, png: [240] });
  const manifest = await readJson(path.join(out, "manifest.json"));
  assert.equal(manifest.sources.state, "verified");
  assert.deepEqual([manifest.plates.release, manifest.plates.dated], ["v1.2.0", "commit"]);
  assert.match(manifest.plates.date, /^\d{4}-\d{2}-\d{2}$/u);
  // A cited file is recorded once, in the data, with its digest, its owner and the relations that cite it; the
  // manifest keeps the binding's state and the number of files it recorded.
  assert.deepEqual(manifest.sources, { state: "verified", count: 1 });
  const data = await readJson(path.join(out, "data/page.json"));
  assert.deepEqual(formatProblems(data), []);
  assert.deepEqual(
    data.evidence.map(({ path: file, owner, relations: citing, state }) => [
      file,
      owner,
      citing,
      state,
    ]),
    [["src/main.mjs", "client", ["r1"], "verified"]],
  );
  assert.match(data.evidence[0].sha256, /^[0-9a-f]{64}$/u);
  // Each cited file keeps its size and the date of its last change at the pin, and the plates draw its parts from them.
  assert.equal(typeof data.evidence[0].bytes, "number");
  // The change date is the commit's UTC day; the plates' date is the committer's own, which may differ by one.
  const changedAt = Number(git("log", "-1", "--format=%ct", "--", "src/main.mjs"));
  assert.equal(data.evidence[0].changed, new Date(changedAt * 1000).toISOString().slice(0, 10));
  // The plates draw a strip in each part that owns files, in the model's own palette, with the fixed bands dated
  // by the pin's day as its committer recorded it, the day the plates' foot prints.
  assert.deepEqual(manifest.style, {
    style: "register",
    palette: "custom",
    names: null,
    roles: SAPPAN,
    bands: {
      spans: [7 * 86400, 30 * 86400, 90 * 86400],
      reference: git("show", "-s", "--format=%cs", revision),
    },
    // Its largest part is drawn at the longest length, since every view holds its strips at that length.
    longest: 252,
  });
  assert.equal(manifest.page.quality, "showcase");
  assert.deepEqual(data.statements.components[0].files, ["src/"]);
  assert.deepEqual(data.statements.relations[0].files, ["src/main.mjs"]);
  const page = await fs.readFile(path.join(out, "page.html"), "utf8");
  assert.ok(page.includes(`"repository":{"url":"${url}","revision":"${revision}"}`));
  // A component's first file is the first file its first claim holds at the revision.
  assert.ok(page.includes('"sources":[{"id":"source-1","title":"Customer","path":"src/main.mjs"}'));
});

test("acceptance and publication require an unchanged delivery", async (t) => {
  const root = await workspace(t);
  const out = path.join(root, "delivery");
  await buildDelivery(await writeModel(t, frontEndsModel()), out, { png: [240] });
  await assert.rejects(acceptDelivery(out, { reviewer: " " }), {
    code: "acceptance_reviewer_missing",
  });
  await assert.rejects(publishDelivery(out, path.join(root, "published")), {
    code: "publish_unaccepted",
  });
  const accepted = await acceptDelivery(out, { reviewer: "Reviewer", note: "Looks right." });
  const record = await readJson(path.join(out, "acceptance.json"));
  // The record's first subject is the manifest, by its digest.
  assert.deepEqual(record.subject[0], {
    name: "manifest.json",
    digest: { sha256: sha256(await fs.readFile(path.join(out, "manifest.json"))) },
  });
  assert.equal(accepted.manifest, record.subject[0].digest.sha256);
  assert.equal(record.predicate.note, "Looks right.");
  await assert.rejects(acceptDelivery(out, { reviewer: "Reviewer" }), {
    code: "acceptance_exists",
  });

  const published = await publishDelivery(out, path.join(root, "published"));
  assert.equal(published.copied, true);
  assert.equal(published.version, accepted.manifest.slice(0, 12));
  assert.deepEqual(await digestTree(published.target), await digestTree(out));
  // The colophon page is published with the delivery it seals.
  assert.ok(
    (await fs.readFile(path.join(published.target, "colophon.pdf"))).equals(
      await fs.readFile(path.join(out, "colophon.pdf")),
    ),
  );
  assert.equal((await publishDelivery(out, path.join(root, "published"))).copied, false);
  await assert.rejects(publishDelivery(out, path.join(root, "published"), { version: "../up" }), {
    code: "publish_version_invalid",
  });
  await fs.writeFile(path.join(published.target, "extra.txt"), "foreign");
  await assert.rejects(publishDelivery(out, path.join(root, "published")), {
    code: "publish_conflict",
  });

  const [image] = await fs.readdir(path.join(out, "images"));
  await fs.writeFile(path.join(out, "images", image), "changed");
  await assert.rejects(
    acceptDelivery(out, { reviewer: "Reviewer" }),
    (error) =>
      error.code === "delivery_changed" &&
      error.problems[0].message.includes(`images/${image} changed`),
  );
  await fs.writeFile(path.join(out, "stray.txt"), "stray");
  await fs.rm(path.join(out, "page.html"));
  await assert.rejects(publishDelivery(out, path.join(root, "other")), (error) => {
    const messages = error.problems.map(({ message }) => message);
    return (
      error.code === "delivery_changed" &&
      messages.includes("page.html is missing") &&
      messages.includes("stray.txt is not in the manifest")
    );
  });
});

test("deliveries need their own manifest, acceptance and plain files", async (t) => {
  const root = await workspace(t);
  await assert.rejects(acceptDelivery(root, { reviewer: "Reviewer" }), {
    code: "delivery_manifest_missing",
  });
  await fs.writeFile(path.join(root, "manifest.json"), "{");
  await assert.rejects(acceptDelivery(root, { reviewer: "Reviewer" }), {
    code: "delivery_manifest_invalid",
  });
  await fs.writeFile(path.join(root, "manifest.json"), JSON.stringify({ format: "other" }));
  await assert.rejects(acceptDelivery(root, { reviewer: "Reviewer" }), {
    code: "delivery_manifest_invalid",
  });
  const out = path.join(root, "delivery");
  await buildDelivery(await writeModel(t, frontEndsModel()), out, { png: [240] });
  await fs.writeFile(
    path.join(out, "acceptance.json"),
    JSON.stringify({ manifest: "0".repeat(64) }),
  );
  await assert.rejects(publishDelivery(out, path.join(root, "published")), {
    code: "acceptance_invalid",
  });
  await fs.symlink("page.html", path.join(out, "alias.html"));
  await assert.rejects(digestTree(out), { code: "delivery_entry_invalid" });
});

test("a delivery whose model id is no directory name is not published", async (t) => {
  const root = await workspace(t);
  for (const id of ["../escape", "con", "shop."]) {
    const out = path.join(root, "delivery");
    await fs.rm(out, { recursive: true, force: true });
    await buildDelivery(await writeModel(t, frontEndsModel()), out, { png: [240] });
    const manifest = await readJson(path.join(out, "manifest.json"));
    await fs.writeFile(
      path.join(out, "manifest.json"),
      JSON.stringify({ ...manifest, model: { ...manifest.model, id } }),
    );
    await assert.rejects(acceptDelivery(out, { reviewer: "Reviewer" }), {
      code: "delivery_manifest_invalid",
    });
    await assert.rejects(publishDelivery(out, path.join(root, "published")), {
      code: "delivery_manifest_invalid",
    });
    await assert.rejects(fs.lstat(path.join(root, "escape")), { code: "ENOENT" });
  }
});
