import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateModel } from "../../src/model/load.mjs";

const MODELS = fileURLToPath(new URL("./models/", import.meta.url));
export const AIGW_MODEL = path.join(MODELS, "aigw.json");
/** The Big Bank sample that the documentation offers readers. */
export const BIG_BANK_MODEL = fileURLToPath(
  new URL("../../examples/big-bank/model.json", import.meta.url),
);
/** Models of two repositories unrelated to this one, authored outside them. */
export const BROWSER_USE_MODEL = path.join(MODELS, "browser-use.json");
export const CONTEXT_MODE_MODEL = path.join(MODELS, "context-mode.json");
/**
 * The overview and proof plane of the ETHOS work as Architecture Publications
 * published it, without sources: the proof plane prints only alone, sparse.
 */
export const ETHOS_PROOF_PLANE_MODEL = path.join(MODELS, "ethos-proof-plane.json");
/** This repository's former self model, now the architecture-publisher work of architecture-publications. */
export const SELF_MODEL = path.join(MODELS, "architecture-publisher.json");

/** A minimal valid model; `extra` replaces or adds top-level fields. */
export function minimalModel(extra = {}) {
  return {
    format: "architecture-publisher.model",
    version: 5,
    id: "minimal",
    title: "Minimal",
    question: "What is minimal?",
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
    ...extra,
  };
}

/**
 * A small model that fills one balanced page: a shop's two front ends behind
 * one gateway, the services it routes to, a queue and its worker, the store
 * they write and the payment provider outside. A model of a few components
 * cannot fill a 16:9 page; a test that needs a delivery and not a filled plate
 * takes `frontEndsModel`.
 */
export function pageModel(extra = {}) {
  const relation = ([from, to, label], index) => ({ id: `r${index + 1}`, from, to, label });
  return minimalModel({
    id: "page",
    title: "Page",
    question: "How does a request reach its store?",
    summary:
      "A customer reaches the gateway through the web front end or the mobile app; the gateway checks the session and routes to the orders API, which writes the database, charges the payment provider and enqueues slow work for the worker.",
    scope: "The request path of a small shop, from its customers to its store.",
    limits: ["An example written to test layout, not a real system."],
    kinds: {
      person: { label: "person", category: "person" },
      frontend: { label: "front end", category: "frontend" },
      service: { label: "service", category: "backend" },
      queue: { label: "queue", category: "backend" },
      database: { label: "database", category: "database" },
      external: { label: "external system", category: "external" },
    },
    components: [
      {
        id: "client",
        label: "Customer",
        kind: "person",
        details: { uses: ["a browser or a phone"] },
      },
      {
        id: "web",
        label: "Web front end",
        kind: "frontend",
        details: { serves: ["HTML pages"], framework: ["React"] },
      },
      {
        id: "mobile",
        label: "Mobile app",
        kind: "frontend",
        details: { platforms: ["iOS", "Android"] },
      },
      {
        id: "gateway",
        label: "API gateway",
        kind: "service",
        details: { checks: ["sessions and rate limits"] },
      },
      {
        id: "auth",
        label: "Identity service",
        kind: "service",
        details: { issues: ["session tokens"] },
      },
      {
        id: "api",
        label: "Orders API",
        kind: "service",
        details: { serves: ["JSON over HTTPS"], language: ["Go"] },
      },
      { id: "queue", label: "Job queue", kind: "queue", details: { engine: ["RabbitMQ"] } },
      {
        id: "worker",
        label: "Worker",
        kind: "service",
        details: { sends: ["e-mail and invoices"] },
      },
      {
        id: "db",
        label: "Database",
        kind: "database",
        details: { engine: ["PostgreSQL"], holds: ["orders and accounts"] },
      },
      {
        id: "payments",
        label: "Payment provider",
        kind: "external",
        details: { charges: ["cards"] },
      },
    ],
    relations: [
      ["client", "web", "uses"],
      ["client", "mobile", "uses"],
      ["web", "gateway", "calls"],
      ["mobile", "gateway", "calls"],
      ["gateway", "auth", "checks sessions"],
      ["gateway", "api", "routes"],
      ["api", "db", "reads and writes"],
      ["api", "payments", "charges"],
      ["api", "queue", "enqueues"],
      ["queue", "worker", "delivers"],
      ["worker", "db", "writes"],
    ].map(relation),
    ...extra,
  });
}

/**
 * The page model's customer and the two front ends the customer uses, with those two relations. It cannot fill a
 * page, so its one plate records the balance gates it misses; a test that needs a delivery and not a filled plate
 * builds it, since a view of few cards asks Archify few questions.
 */
export function frontEndsModel(extra = {}) {
  const { kinds, components, relations } = pageModel();
  const parts = ["client", "web", "mobile"];
  return pageModel({
    question: "How does a customer reach the shop?",
    summary: "A customer reaches the shop through the web front end or the mobile app.",
    scope: "A small shop's customer and its two front ends.",
    kinds: { person: kinds.person, frontend: kinds.frontend },
    components: components.filter(({ id }) => parts.includes(id)),
    relations: relations.filter(({ id }) => ["r1", "r2"].includes(id)),
    ...extra,
  });
}

/** A chain or graph of components named c1..cN with the given relations. */
export function graphModel(count, edges, extra = {}) {
  return minimalModel({
    id: "graph",
    components: Array.from({ length: count }, (_, index) => ({
      id: `c${index + 1}`,
      label: `Component ${index + 1}`,
    })),
    relations: edges.map(([from, to, label = "uses"], index) => ({
      id: `r${index + 1}`,
      from: `c${from}`,
      to: `c${to}`,
      label,
    })),
    ...extra,
  });
}

/**
 * A fresh temporary directory, removed when the test ends.
 * @param {import("node:test").TestContext} t
 */
export async function temporaryDirectory(t, prefix = "archpub-") {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return directory;
}

/**
 * Write a model to a fresh temporary file, removed when the test ends, and
 * return its path. A model that names a style file gets, in order of preference, the style file the test passes as
 * `look`, the fixture's own beside a file of the same name, or an empty one, which states the house's defaults.
 * @param {import("node:test").TestContext} t
 * @param {unknown} model
 * @param {Record<string, unknown>} [look] the style file a model of this test names
 */
export async function writeModel(t, model, look) {
  const directory = await temporaryDirectory(t, "archpub-model-");
  const file = path.join(directory, "model.json");
  await fs.writeFile(file, typeof model === "string" ? model : JSON.stringify(model));
  if (model !== null && typeof model === "object" && typeof model.style === "string") {
    const target = path.join(directory, model.style);
    if (look) {
      await fs.writeFile(target, `${JSON.stringify(look, null, 2)}\n`);
      return file;
    }
    const name = path.basename(model.style);
    const sources = [
      path.join(MODELS, name),
      fileURLToPath(new URL("../../examples/big-bank/", import.meta.url)) + name,
    ];
    let copied = false;
    for (const source of sources)
      if (
        await fs.access(source).then(
          () => true,
          () => false,
        )
      ) {
        await fs.cp(source, target);
        copied = true;
        break;
      }
    if (!copied) await fs.writeFile(target, "{}\n");
  }
  return file;
}

/** The refusal's problems as `code path` lines. */
export function problemsOf(model, options) {
  try {
    validateModel(model, options);
  } catch (error) {
    assert.equal(error.code, "model_invalid");
    return error.problems.map(({ code, path: where }) => `${code} ${where}`);
  }
  assert.fail("the model was accepted");
}

/**
 * Validate a model that states its kinds' icons in the model, as a version 4 model did: the icons move into the style
 * file beside it, as `archpub migrate` writes one, so the drawing a test measures stays the same.
 * @param {any} model
 * @param {{ icon?: (name: string) => boolean }} [options]
 */
export function validateStyled(model, options = {}) {
  const kinds = {};
  const copy = { ...model, kinds: {} };
  for (const [id, kind] of Object.entries(model.kinds ?? {})) {
    const { icon, ...rest } = kind;
    copy.kinds[id] = rest;
    if (icon !== undefined) kinds[id] = { icon };
  }
  const styleFile = Object.keys(kinds).length
    ? { path: "style.json", sha256: null, parsed: { kinds } }
    : undefined;
  return validateModel(copy, styleFile ? { ...options, styleFile } : options);
}
