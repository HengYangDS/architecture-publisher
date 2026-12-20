import assert from "node:assert/strict";
import test from "node:test";
import { wordsOf } from "../src/locale.mjs";
import { archifyIds, diagramCandidates } from "../src/map/archify.mjs";
import { explainerDraft, explainerPage, holdDelivery } from "../src/map/explainer.mjs";
import {
  checkPageModel,
  guideIds,
  guideWithSpine,
  indexPanel,
  overviewPanels,
  spineKeys,
} from "../src/map/page-spine.mjs";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { pageStartsAgain } from "../src/map/page-run.mjs";
import { minimalModel } from "./fixtures/models.mjs";

const fits = async () => ({ fits: true, width: 2400, height: 1350 });
const viewsOf = (model) => planViews(model, fits);

/** A shop of two views over a repository, with an overview that states a course and every kind of block. */
const shopInput = () =>
  minimalModel({
    id: "shop",
    title: "Shop",
    summary: "Orders flow from the web to the store.",
    scope: "Checkout only",
    limits: ["Payments are out of scope."],
    editors: [{ name: "the shop team" }],
    repository: {
      name: "shop",
      url: "https://example.invalid/shop.git",
      revision: "a".repeat(40),
    },
    kinds: { service: { label: "service", category: "backend" } },
    components: [
      { id: "web", label: "Web", kind: "service", files: ["src/main.go"] },
      { id: "store", label: "Store", kind: "service", files: ["src/store.go"] },
    ],
    relations: [{ id: "r", from: "web", to: "store", label: "writes" }],
    views: [
      { id: "web", question: "What does the web do?", members: ["web", "store"] },
      { id: "store", title: "Store", question: "Where do orders go?", members: ["store", "web"] },
    ],
    overview: {
      claim: "Two parts, one call",
      lead: "The web calls the store.",
      course: {
        steps: [
          { id: "ask", label: "Ask", note: "a request arrives", view: "web" },
          { id: "keep", part: "store", note: "the order is kept", view: "store" },
        ],
        lines: [{ from: "keep", to: ["ask"], label: "a later order asks again" }],
        passes: [{ after: "ask", label: "checked" }],
        spurs: [{ at: "ask", id: "import", label: "Import", note: "read from a file" }],
        parallel: [{ from: "ask", to: "keep", tracks: 2 }],
      },
      blocks: [
        {
          title: "One call",
          stations: [
            { id: "in", label: "In" },
            { id: "out", label: "Out" },
          ],
          pass: { after: "in", label: "sent" },
          aside: { from: "in", label: "refused" },
          view: "store",
        },
        { title: "Terms", items: [["state", "none between calls"]], view: "web" },
        {
          title: "Who decides",
          columns: ["What", "Who"],
          rows: [
            ["The call", "Web"],
            ["The answer", "Store"],
          ],
        },
        {
          title: "Around it",
          lists: [
            { title: "Before", items: [["setup", "once"]] },
            { title: "After", items: [["review", "weekly"]] },
          ],
        },
        { title: "Not covered", text: "Tests are not on this page." },
      ],
    },
  });
const shop = () => validateModel(shopInput());

const guideDraft = [
  "# Author guide {#guide}",
  "",
  "The shop in a paragraph.",
  "",
  "- [The web](#web)",
  "- [The store](#store)",
  "",
  '@answer scope="Only the happy path."',
  "",
  "@meta style=editorial",
  "@meta repo_provider=gitlab repo_link_mode=local-only",
  '@source main title="Main" path="src/main.go" lines=1:1',
  "",
  "## The web {#web}",
  "",
  '@prose id=web-text text="The web serves pages."',
  "",
].join("\n");

test("the overview panels are drawn from the model's statement, each plate number a link to its view", () => {
  const model = shop();
  const panels = overviewPanels(model, (key) => key, { web: "02", store: "01" }, wordsOf("en"));
  assert.deepEqual(panels, [
    [
      "## Two parts, one call {#overview}",
      "",
      "The web calls the store.",
      "",
      "@steps id=overview-steps",
      "| overview-step-1 | Ask [plate 02](#view-web) | a request arrives |",
      "| overview-step-2 | Store [plate 01](#view-store) | the order is kept |",
      "",
      "@facts",
      "| Store → Ask | a later order asks again |",
      "| Ask → Store | 2 |",
      "| at Ask | Import: read from a file |",
      "| after Ask | checked |",
    ].join("\n"),
    [
      "## One call [plate 01](#view-store) {#overview-1}",
      "",
      "@steps id=overview-1-steps",
      "| overview-1-step-1 | In |",
      "| overview-1-step-2 | Out |",
      "",
      "@facts",
      "| after In | sent |",
      "| at In | refused |",
    ].join("\n"),
    [
      "## Terms [plate 02](#view-web) {#overview-2}",
      "",
      "@facts",
      "| state | none between calls |",
    ].join("\n"),
    [
      "## Who decides {#overview-3}",
      "",
      "| What | Who |",
      "| --- | --- |",
      "| The call | Web |",
      "| The answer | Store |",
    ].join("\n"),
    [
      "## Around it {#overview-4}",
      "",
      "**Before**",
      "",
      "@facts",
      "| setup | once |",
      "",
      "**After**",
      "",
      "@facts",
      "| review | weekly |",
    ].join("\n"),
    ["## Not covered {#overview-5}", "", "Tests are not on this page."].join("\n"),
  ]);
  // Without the plates no plate number is set, and a model without an overview has no panel.
  assert.ok(
    !overviewPanels(model, (key) => key, {}, wordsOf("en"))
      .join("\n")
      .includes("plate"),
  );
  const local = validateModel({ ...shopInput(), overview: undefined });
  assert.deepEqual(
    overviewPanels(local, (key) => key, { web: "02" }, wordsOf("en")),
    [],
  );
});

test("the index gives each view and part an address and names the kind and plates of each part", async () => {
  const model = shop();
  const views = await viewsOf(model);
  const id = (key) => key;
  assert.equal(
    indexPanel(model, views, id, { web: "02", store: "01" }, wordsOf("en")),
    [
      "## Index {#index}",
      "",
      '@comparison id=index-views label="view" columns="plates"',
      "| [What does the web do?](#view-web) | [plate 02](#view-web) |",
      "| [Where do orders go?](#view-store) | [plate 01](#view-store) |",
      "",
      '@comparison id=index-parts label="component" columns="kind,plates"',
      "| Web {#part-web} | service | [plate 02](#view-web), [plate 01](#view-store) |",
      "| Store {#part-store} | service | [plate 02](#view-web), [plate 01](#view-store) |",
    ].join("\n"),
  );
  // On a guide page the view's address is its own row; without the plates, no plate number is set.
  const guide = indexPanel(model, views, id, { web: "02" }, wordsOf("en"), { guide: true });
  assert.match(
    guide,
    /^\| What does the web do\? \{#view-web\} \| \[plate 02\]\(#view-web\) \|$/mu,
  );
  assert.match(guide, /^\| Where do orders go\? \{#view-store\} \| — \|$/mu);
  assert.doesNotMatch(indexPanel(model, views, id, {}, wordsOf("en")), /\[plate/u);
});

test("a guide is composed under the spine, its own words kept and the spine's addresses suffixed where they repeat", async () => {
  const model = shop();
  const views = await viewsOf(model);
  const words = wordsOf("en");
  const ids = guideIds(guideDraft, model, views, archifyIds);
  const id = (key) => ids.get(key);
  const composed = guideWithSpine(guideDraft, model, views, { web: "02", store: "01" }, words, id);
  assert.equal(
    composed,
    `${[
      "# What is minimal? {#page-shop}",
      "Orders flow from the web to the store.",
      "- [The web](#web)\n- [The store](#store)",
      '@answer scope="Checkout only. Payments are out of scope. Edited by the shop team. Only the happy path."',
      [
        "@meta style=editorial",
        "@meta repo_provider=gitlab repo_link_mode=local-only",
        `@meta locale=en repo_url="https://example.invalid/shop.git" repo_revision=${"a".repeat(40)} repo_provider="gitlab" repo_link_mode="local-only"`,
        '@source main title="Main" path="src/main.go" lines=1:1',
      ].join("\n"),
      ...overviewPanels(model, id, { web: "02", store: "01" }, words),
      indexPanel(model, views, id, { web: "02", store: "01" }, words, { guide: true }),
      "## Author guide {#guide}",
      "The shop in a paragraph.",
      "## The web {#web}",
      '@prose id=web-text text="The web serves pages."',
    ].join("\n\n")}\n`,
  );
  // An address the author already took stays the author's; the spine's is suffixed.
  const collided = guideDraft.replace(
    "## The web {#web}",
    "## Overview {#overview}\n\nMine.\n\n## Guide {#guide}\n\nAlso mine.\n\n## The web {#web}",
  );
  const taken = guideIds(collided, model, views, archifyIds);
  assert.equal(taken.get("overview"), "overview-2");
  assert.equal(taken.get("page-shop"), "page-shop");
  assert.equal(taken.get("guide"), "guide-2");
  // The delivered page is read back against the addresses the author's ids leave the spine.
  const overview = taken.get("overview");
  const plates = { web: "02", store: "01" };
  const lines = [
    "<h1>What is minimal?</h1>",
    '<meta name="description" content="Orders flow from the web to the store.">',
    `<section id="${overview}"><h2>Two parts, one call</h2></section>`,
    ...views.map((view) => {
      const address = taken.get(`view-${view.id}`);
      return `<tr id="${address}"><a href="#${address}" data-block-ref="${address}">plate ${plates[view.id]}</a></tr>`;
    }),
    ...model.components.map((component) => `<tr id="${taken.get(`part-${component.id}`)}"></tr>`),
  ];
  const expected = { model, views, plates, ids: taken, words, revision: null };
  assert.deepEqual(checkPageModel(lines.join(""), expected), []);
  assert.deepEqual(
    checkPageModel(lines.join("").replace(`id="${overview}"`, 'id="overview"'), expected).map(
      ({ path }) => path,
    ),
    ["/overview"],
  );
  const withoutRepo = validateModel({ ...shopInput(), repository: undefined });
  const noPin = guideWithSpine(guideDraft, withoutRepo, views, {}, words, (key) => key);
  assert.match(noPin, /^@meta locale=en$/mu);
});

test("the page check names each part of the model the delivered page does not match", async () => {
  const model = shop();
  const views = await viewsOf(model);
  const ids = archifyIds([...spineKeys(model, views), "page-shop"]);
  const plates = { web: "02", store: "01" };
  const expected = { model, views, plates, ids, words: wordsOf("en"), revision: null };
  const page = [
    "<h1>What is minimal?</h1>",
    '<meta name="description" content="Orders flow from the web to the store.">',
    '<section id="overview"><h2>Two parts, one call</h2></section>',
    '<tr id="view-web"><a href="#view-web" data-block-ref="view-web">plate 02</a></tr>',
    '<tr id="view-store"><a href="#view-store" data-block-ref="view-store">plate 01</a></tr>',
    '<tr id="part-web"></tr><tr id="part-store"></tr>',
  ].join("");
  assert.deepEqual(checkPageModel(page, expected), []);
  const paths = (html, over = {}) =>
    checkPageModel(html, { ...expected, ...over }).map(({ path }) => path);
  assert.deepEqual(paths(page.replace("What is minimal?", "Another question")), ["/title"]);
  assert.deepEqual(paths(page.replace("Orders flow", "Other")), ["/summary"]);
  assert.deepEqual(paths(page.replace("Two parts, one call", "Something else")), ["/overview"]);
  assert.deepEqual(paths(page.replace('id="view-store"><a', 'id="other"><a')), ["/views/store"]);
  assert.deepEqual(paths(page.replace('id="part-store"', 'id="other"')), ["/parts/store"]);
  assert.deepEqual(paths(page.replace(">plate 02<", ">02<")), ["/views/web"]);
  assert.deepEqual(paths(page.replace("</code>", ""), { revision: "b".repeat(40) }), [
    "/sources/revision",
  ]);
  assert.deepEqual(paths(page.replace('id="part-web"></tr>', "")), ["/parts/web"]);
});

test("a delivered page carries the spine and its plate links, and one that differs from the model is refused", async () => {
  const model = shop();
  const views = await viewsOf(model);
  const plates = { web: "02", store: "01" };
  const page = await explainerPage(model, views, { deliver: "shop.html", plates });
  const html = page.delivered.bytes.toString("utf8");
  assert.match(html, /<h1>What is minimal\?<\/h1>/u);
  assert.match(html, /id="overview"/u);
  assert.match(html, /id="index"/u);
  assert.match(html, /id="part-web"/u);
  assert.match(html, /<a href="#view-web" data-block-ref="view-web">plate 02<\/a>/u);
  // The same delivery read against another model is refused, naming the check that failed.
  const other = {
    ...page,
    delivered: null,
    expected: { ...page.expected, model: { ...model, question: "What else is minimal?" } },
  };
  await assert.rejects(holdDelivery(other, "shop.html"), (error) => {
    assert.equal(error.code, "page_model_mismatch");
    assert.deepEqual(
      error.problems.map(({ code, path }) => [code, path]),
      [["page_model_mismatch", "/title"]],
    );
    return true;
  });
  // A generated draft without an overview carries the index alone.
  const local = validateModel({ ...shopInput(), overview: undefined });
  const localViews = await viewsOf(local);
  const diagrams = localViews.map((view) => diagramCandidates(local, view)[0]);
  const draft = explainerDraft(local, localViews, diagrams).draft;
  assert.match(draft, /^## Index \{#index\}$/mu);
  assert.doesNotMatch(draft, /\{#overview/u);
});

test("a summary holding < and & is read back as delivered, not stripped as markup", async () => {
  const model = validateModel({ ...shopInput(), summary: "calls a < b & c > d" });
  const views = await viewsOf(model);
  const plates = { web: "02", store: "01" };
  const page = await explainerPage(model, views, { deliver: "shop.html", plates });
  const html = page.delivered.bytes.toString("utf8");
  assert.match(html, /<meta name="description" content="calls a \\&lt; b &amp; c \\&gt; d">/u);
  await holdDelivery(page, "shop.html");
});

test("a guide under a model with no scope gets no empty scope sentence", async () => {
  const model = validateModel(minimalModel());
  const views = await viewsOf(model);
  const words = wordsOf("en");
  const none = guideWithSpine("# Mine {#guide}\n\nIntro.\n", model, views, {}, words, (k) => k);
  assert.doesNotMatch(none, /@answer/u);
  const authored = guideWithSpine(
    '# Mine {#guide}\n\nIntro.\n\n@answer scope="Happy path only."\n',
    model,
    views,
    {},
    words,
    (k) => k,
  );
  assert.match(authored, /^@answer scope="Happy path only\."$/mu);
});

test("a view heading holding a bracket is set as text where Archify would end a link label", async () => {
  const model = validateModel({
    ...minimalModel(),
    views: [
      { id: "w", question: "What does [web] do?", members: ["a", "b"] },
      { id: "s", question: "Where do orders go?", members: ["a"] },
    ],
  });
  const views = await viewsOf(model);
  const index = indexPanel(model, views, (key) => key, { w: "01" }, wordsOf("en"));
  assert.match(index, /^\| What does \\\[web\\\] do\? \| \[plate 01\]\(#view-w\) \|$/mu);
  assert.match(index, /^\| \[Where do orders go\?\]\(#view-s\) \| — \|$/mu);
  const diagrams = views.map((view) => diagramCandidates(model, view)[0]);
  const draft = explainerDraft(model, views, diagrams).draft;
  assert.match(draft, /^- What does \\\[web\\\] do\?$/mu);
  assert.match(draft, /^- \[Where do orders go\?\]\(block:view-s\)$/mu);
});

test("the page starts again only where its plate numbers change", () => {
  const work = Promise.resolve();
  const numbers = { web: "02", store: "01" };
  assert.equal(pageStartsAgain({ work: null, plates: null }, numbers), true);
  assert.equal(pageStartsAgain({ work, plates: numbers }, { ...numbers }), false);
  assert.equal(pageStartsAgain({ work, plates: { web: "02" } }, numbers), true);
  assert.equal(pageStartsAgain({ work, plates: numbers }, { web: "02", store: "02" }), true);
  assert.equal(pageStartsAgain({ work, plates: {} }, numbers), true);
});
