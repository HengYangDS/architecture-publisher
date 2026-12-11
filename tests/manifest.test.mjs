import assert from "node:assert/strict";
import test from "node:test";
import { DELIVERY_VERSION, PNG_WIDTHS, platePages, plateSummary } from "../src/manifest.mjs";

test("a plate's record names its images and its figure's two files, lists the balance gates it misses, and holds no such key when it misses none", () => {
  const plate = {
    page: 3,
    views: ["request-path", "failures"],
    share: 0.62,
    reading: "beside",
    composition: { columns: 3, rows: 2 },
    measures: { ink: 0.41 },
    misses: [],
  };
  assert.deepEqual(PNG_WIDTHS, [3840]);
  const balanced = plateSummary(plate, [PNG_WIDTHS[0], 2400, 960]);
  assert.deepEqual(Object.keys(balanced), [
    "page",
    "views",
    "share",
    "reading",
    "images",
    "figures",
    "composition",
    "measures",
  ]);
  // The default width names the plate's image plainly, and every other width by its number.
  assert.deepEqual(balanced.images, [
    { width: 3840, file: "images/03-request-path+failures.png" },
    { width: 2400, file: "images/03-request-path+failures-2400.png" },
    { width: 960, file: "images/03-request-path+failures-960.png" },
  ]);
  // The figure set alone is two files whatever the widths, named as the plate's page is.
  assert.deepEqual(balanced.figures, [
    { format: "png", file: "figures/03-request-path+failures.png" },
    { format: "svg", file: "figures/03-request-path+failures.svg" },
  ]);
  const misses = [{ measure: "figure-share", value: 0.3, limit: 0.5 }];
  const missing = plateSummary({ ...plate, misses }, [960]);
  assert.deepEqual(Object.keys(missing), [...Object.keys(balanced), "misses"]);
  assert.deepEqual(missing.misses, misses);
});

test("a delivery's plates are read by one accessor, which reads the array and the object shape alike", () => {
  // The deliveries before version 10 recorded the plates as a top-level array and the release and date on `edition`;
  // the current version records them as an object with `pages`, `release` and `date`. The shape decides, not the
  // version: version 8 and version 9 both wrote the array (a version 9 object also stands in this worktree's own
  // build output), so a reader that keyed on the version would lose a version 8 delivery's plates and its release.
  assert.equal(DELIVERY_VERSION, 10);
  const pages = [{ page: 1, views: ["one"] }];
  for (const version of [8, 9, 10]) {
    assert.deepEqual(
      platePages({ version, plates: pages, edition: { release: "1.2.0", date: "2026-1-2" } }),
      {
        pages,
        release: "1.2.0",
        date: "2026-1-2",
      },
      `version ${version}`,
    );
  }
  assert.deepEqual(
    platePages({
      version: 10,
      plates: { pages, release: "1.3.0", date: "2026-2-3" },
    }),
    { pages, release: "1.3.0", date: "2026-2-3" },
  );
  assert.deepEqual(
    platePages({
      version: 9,
      plates: { pages, release: "1.3.0", date: "2026-2-3" },
    }),
    { pages, release: "1.3.0", date: "2026-2-3" },
  );
  assert.deepEqual(platePages({ version: DELIVERY_VERSION, plates: null }), {
    pages: [],
    release: null,
    date: null,
  });
});
