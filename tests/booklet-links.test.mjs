import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { flags, recordOf, stage, typeset } from "./fixtures/booklet-work.mjs";
import { readPdfStructure } from "./fixtures/pdf.mjs";

/**
 * The booklet's links and its outline, read from the built PDF itself: every named destination lands on the page its
 * label stands on, every link resolves to a page of the book, the contents rows lead to the views they name, a
 * view's page leads nowhere but its own page, the contents, the overview and the parts chapter, each trimmed page's
 * hint leads to the page its range starts on, the parts chapter names each view on the page the view stands on, and
 * the outline lists the pages the bookmarked headings stand on, in the order the document sets them.
 */

test("every link lands on the page its target stands on, and the outline lists the same pages", async () => {
  const record = recordOf();
  const dir = await stage(record);
  try {
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
    const book = readPdfStructure(await fs.readFile(path.join(dir, "booklet.pdf")));
    const names = [...book.names.keys()].sort();
    const asked =
      `(pages: (${names.map((name) => `"${name}": query(label("${name}")).first().location().page()`).join(", ")}), ` +
      `parts: (${record.kinds
        .flatMap((kind) =>
          kind.parts.map((one) => `"${one.id}": query(<part-${one.id}>).first().location().page()`),
        )
        .join(", ")}), ` +
      "outline: query(heading.where(bookmarked: true)).map((one) => one.location().page()), " +
      "trimmed: query(<booklet-trimmed>).map((one) => (page: one.location().page(), from: one.value.from)))";
    const { stdout } = await typeset(dir, [
      "eval",
      asked,
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const facts = JSON.parse(stdout);

    // The rows and the view heads are named destinations, so the walk below covers them.
    assert.ok(names.includes("contents"), `the destinations name no contents: ${names.join(", ")}`);
    for (const view of record.views)
      assert.ok(
        names.includes(`view-${view.id}`),
        `the destinations name no view ${view.id}: ${names.join(", ")}`,
      );

    // Every named destination lands on the page the document puts its label on.
    for (const [name, object] of book.names)
      assert.equal(
        book.pageOf(object),
        facts.pages[name],
        `destination ${name} lands on page ${book.pageOf(object)}, and its label stands on page ${facts.pages[name]}`,
      );

    // Every link resolves to a page of the book, and every annotation is one of the two kinds the class sets.
    for (const link of book.links) {
      if (link.kind === "uri") continue;
      assert.ok(
        link.kind === "name" || link.kind === "ref",
        `an annotation on page ${link.page} is neither a link nor a file link`,
      );
      assert.ok(
        Number.isInteger(link.target) && link.target >= 1 && link.target <= book.pageCount,
        `the ${link.kind} link on page ${link.page} leads to page ${link.target} of ${book.pageCount}`,
      );
    }

    // The contents rows name every view, and each row's link leads to the page its view stands on.
    const contents = book.links.filter(
      (link) => link.page === facts.pages.contents && link.kind === "name",
    );
    for (const view of record.views) {
      const name = `view-${view.id}`;
      const row = contents.find((link) => link.name === name);
      assert.ok(row, `no contents row on page ${facts.pages.contents} links to ${name}`);
      assert.equal(
        row.target,
        facts.pages[name],
        `the contents row to ${name} leads to page ${row.target}, and its view stands on page ${facts.pages[name]}`,
      );
    }

    // A view's page leads nowhere but its own page (its cards' and entries' anchors), the contents its running line
    // names, the overview its step came from, its figure's cards for parts it only names, and — for a trimmed page —
    // the parts chapter's first page of its range. Each card for a part it only names lands on the page that part
    // stands on; never does a link lead to another view's page or to an entry's page.
    const parts = facts.pages.parts;
    for (const view of record.views) {
      const page = facts.pages[`view-${view.id}`];
      const allowed = new Set([page, facts.pages.contents, facts.pages.overview]);
      const hint = facts.trimmed.find((one) => one.page === page);
      const into = [];
      for (const link of book.links.filter((one) => one.page === page && one.kind !== "uri")) {
        if (link.target >= parts) into.push(link.target);
        else
          assert.ok(
            allowed.has(link.target),
            `the link on view page ${page} leads to page ${link.target}, which is neither its own page, the contents, the overview, nor the parts on page ${parts}`,
          );
      }
      const named = (view.figure?.cards ?? [])
        .filter((card) => !view.shown.some((one) => one.id === card.id))
        .map((card) => facts.parts[card.id]);
      const expected = hint ? [...named, hint.from] : named;
      assert.deepEqual(
        into.sort((a, b) => a - b),
        expected.sort((a, b) => a - b),
        `view page ${page} links into the parts chapter at ${into.join(", ")}, and the parts it only names and its hint stand at ${expected.join(", ")}`,
      );
    }

    // The parts chapter names each view, and each name leads to the page its view stands on.
    const named = new Set(
      book.links
        .filter((link) => link.page >= parts && link.kind !== "uri")
        .map((link) => link.target),
    );
    for (const view of record.views)
      assert.ok(
        named.has(facts.pages[`view-${view.id}`]),
        `no part's entry names view ${view.id} on the page it stands on, page ${facts.pages[`view-${view.id}`]}`,
      );

    // The outline lists the bookmarked headings, in the document's order, on the pages they stand on.
    assert.ok(book.outline.length > 0, "the outline lists nothing");
    assert.deepEqual(
      book.outline.map((item) => item.target),
      facts.outline,
      "the outline's pages differ from the pages its headings stand on",
    );
    for (const item of book.outline)
      assert.ok(item.title.length > 0, "an outline item has no title");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
