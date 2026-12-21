import { createHash } from "node:crypto";
import path from "node:path";
import { CATALOGUE } from "./facts/catalogue.mjs";
import { HOUSE } from "./house.mjs";
import { archifyIds } from "./map/archify.mjs";
import {
  blockTitles,
  guideCitations,
  guideDiagrams,
  guideSummary,
  readGuide,
} from "./map/guide.mjs";
import { parsedGuide } from "./map/guide-parse.mjs";
import { guideText } from "./map/guide-text.mjs";
import { MODEL_FORMAT, MODEL_VERSION } from "./model/load.mjs";
import { DELIVERY_ROWS, MODEL, TAKEN, filesOf } from "./names.mjs";
import { dataCounts, platesData, serializeData } from "./pinned/data.mjs";
import { evidenceTable } from "./pinned/evidence.mjs";
import { plateEntry, plateScales } from "./pinned/face.mjs";
import {
  guideFigures,
  requireFaces,
  requireProjections,
  requireReaderIds,
} from "./pinned/invariants.mjs";
import { readerFile } from "./pinned/reader.mjs";
import { refuse } from "./refusal.mjs";
import { readAtPin } from "./sources/bind.mjs";
import { DELIVERY_FORMAT, DELIVERY_VERSION, overviewImages, plateSummary } from "./manifest.mjs";

/**
 * The pinned plates of one build: what the build holds, handed as values to the unit that writes the data and the
 * reader file, and held to the model and to itself before anything is written. A check gathers it to report its
 * counts; a build gathers it again when the plates are typeset, with each plate's page, and writes it.
 */

/** What a refusal calls each file of a delivery whose name is fixed or the model's id, by role: the table's. */
const CALLED = new Map(
  DELIVERY_ROWS.filter((row) => row.called).map((row) => [row.role, row.called]),
);

/**
 * Refuse a model whose id would name two files of its delivery alike: a file named by the id, such as its data
 * `data/<model id>.json` or its plates `<model id>.pdf`, that takes the name of a file the delivery names itself.
 * @param {string} id the model's id
 */
export function requireDeliveryNames(id) {
  const taken = TAKEN.find((each) => each.id === id);
  if (!taken) return;
  const message = `\`${taken.file}\` would be both ${CALLED.get(taken.role)} and ${CALLED.get(taken.takes)}`;
  refuse(
    "delivery_name_taken",
    `A delivery of the model \`${id}\` would hold two files of one name: ${message}. Give the model another id.`,
    [{ code: "delivery_name_taken", path: "/id", message }],
  );
}

/**
 * The guide a model names, read once, whichever media are built: its draft and the files it names, its citations
 * and, with a checkout, what Git holds at the pin of the paths it alone cites, which join no binding, and of the
 * bound files it cites lines of. A path it cites that is no file at the pin, or a range that is not lines of its
 * file there, is refused here, before a view is planned or a page prepared: a delivery names as evidence only what
 * the build read. Without a checkout nothing is read at the pin and nothing is known to be absent. None when the model
 * names no guide.
 * @param {any} model
 * @param {string} modelPath
 * @param {{ records: ReadonlyArray<{ path: string }> }} binding
 * @param {string | null} repo the checkout the pin was read in, or none
 */
export async function guideOf(model, modelPath, binding, repo) {
  if (!model.guide) return null;
  const guide = await readGuide(path.resolve(path.dirname(modelPath), model.guide));
  const citations = guideCitations(guide.entries);
  const document = await parsedGuide(guide.text);
  if (!repo) return { ...guide, document, citations, read: new Map() };
  const { revision } = model.repository;
  const bound = new Set(binding.records.map((record) => record.path));
  const alone = citations.filter((citation) => !bound.has(citation.path));
  const read = readAtPin(
    repo,
    revision,
    citations
      .filter((citation) => citation.lines || !bound.has(citation.path))
      .map((citation) => citation.path),
  );
  const missing = alone.filter((citation) => !read.has(citation.path));
  if (missing.length)
    refuse(
      "guide_file_missing",
      `The files the guide ${model.guide} cites do not hold at the model's revision.`,
      missing.map(({ where, path: file }) => ({
        code: "guide_file_missing",
        path: where,
        message: `${file} is not a file at ${revision}`,
      })),
    );
  // A range is lines of its file when it runs forward from line 1 at the earliest to the file's last line at most.
  const past = citations.flatMap(({ where, path: file, lines }) => {
    const last = read.get(file)?.lines;
    if (!lines || last === undefined) return [];
    const [from, to] = lines;
    return 1 <= from && from <= to && to <= last ? [] : [{ where, file, lines, last }];
  });
  if (past.length)
    refuse(
      "guide_range_missing",
      `The lines the guide ${model.guide} cites do not hold at the model's revision.`,
      past.map(({ where, file, lines: [from, to], last }) => {
        const held = `${last} ${last === 1 ? "line" : "lines"}`;
        return {
          code: "guide_range_missing",
          path: where,
          message: `lines ${from}:${to} are not lines of ${file}, which has ${held} at ${revision}`,
        };
      }),
    );
  return { ...guide, document, citations, read };
}

/**
 * The guide's record: its summary, of which the data takes its draft, the files it names and whether a page
 * verified its sources, and its figures matched to the model. A build that delivers no page prepared none, and then
 * no page verified them.
 */
function guideRecord(guide, page, evidence, model, pinned) {
  const documents = guide.entries
    .slice(1)
    .filter(({ name }) => name.endsWith(".json"))
    .map(({ name, bytes }) => ({ name, document: JSON.parse(bytes.toString("utf8")) }))
    .filter(({ document }) => document !== null);
  const summary = guideSummary(
    page?.kind === "guide"
      ? page
      : /** @type {any} */ ({ path: model.guide, entries: guide.entries, repo: null }),
  );
  return {
    ...summary,
    figures: guideFigures({ documents, evidence, relations: model.relations, pinned }),
  };
}

/**
 * The ids the page the publisher generates draws, by the model's ids, read back from each diagram's document: a
 * card through the diagram's own table of nodes, a connection through the names Archify is given for the view's
 * relations, a line of an overview as the relations it stands for. A name that leads back to no id stands as it
 * is, and is then refused as one the data lacks. A guide is its author's document and is not read here.
 * @param {any} page the page as prepared, or none
 * @param {readonly any[]} views the planned views
 */
function pageProjections(page, views) {
  if (!page || page.kind === "guide") return [];
  return page.diagrams.map((diagram) => {
    const view = views.find(({ id }) => id === diagram.view);
    const parts = new Map([...diagram.nodes].map(([id, node]) => [node, id]));
    const lines = new Map(
      [...archifyIds(view.relations.map(({ id }) => id))].map(([id, line]) => [line, id]),
    );
    const grouped = new Set(view.components.filter(({ group }) => group).map(({ id }) => id));
    const drawn = diagram.document.components.map(({ id }) => parts.get(id) ?? id);
    return {
      projection: `page's diagram of ${diagram.view}`,
      components: drawn.filter((id) => !grouped.has(id)),
      groups: drawn.filter((id) => grouped.has(id)),
      relations: diagram.document.connections.flatMap(({ id }) => {
        const relation = view.relations.find((one) => one.id === lines.get(id));
        return relation ? (relation.relations ?? [relation.id]) : [id];
      }),
    };
  });
}

/**
 * Gather the pinned plates, hold it to its invariants and return it as the delivery's files. The reader file's
 * statement ids are the model's, each plate's face is its view's statement set, and no projection holds what the
 * data lacks: a difference refuses, before anything is written. Without the pages of a typeset plates no plate
 * carries one.
 * @param {{ loaded: { content: Uint8Array, sha256: string, bytes: number }, model: any, binding: any, facts: any,
 *   views: readonly any[], plates: readonly any[], styleRecord: Record<string, any>, media: readonly string[],
 *   overview: { statement: string } | null, page: any, guide: Awaited<ReturnType<typeof guideOf>>, publisher: string }} held
 *   what the build prepared: the model as read and validated, the binding, the layer of facts, the plan, the plates
 *   as drawn, the style's record, the media, the overview when one is set, the page when one is prepared, the
 *   guide, and the publisher's version
 * @param {readonly number[]} widths the widths the plates' images are rendered at
 * @param {ReadonlyArray<{ number: number, page: number }> | null} [platePages] each plate's page in the PDF
 */
export function pinnedEdition(held, widths, platePages = null) {
  const { model, binding, facts, views, guide } = held;
  const evidence = evidenceTable({
    records: binding.records,
    citations: guide?.citations,
    read: guide?.read,
  });
  const pages = new Map(platePages?.map(({ number, page }) => [number, page]));
  const scales = plateScales({ longest: held.styleRecord.longest, scale: facts.scale });
  const data = platesData({
    delivery: { format: DELIVERY_FORMAT, version: DELIVERY_VERSION },
    publisher: { name: "architecture-publisher", version: held.publisher },
    model,
    file: {
      sha256: held.loaded.sha256,
      bytes: held.loaded.bytes,
      format: MODEL_FORMAT,
      version: MODEL_VERSION,
    },
    state: binding.state,
    views,
    plates: held.plates.map((plate) => {
      const { images, figures } = plateSummary(plate, widths);
      return plateEntry(plate, {
        page: pages.get(plate.page),
        images,
        figures,
        house: HOUSE,
        scales,
      });
    }),
    facts: [...facts.all(), ...views.flatMap((view) => facts.view(view).all())],
    catalogue: CATALOGUE,
    evidence,
    guide: guide && guideRecord(guide, held.page, evidence, model, binding.state === "verified"),
    overview: held.overview && {
      statement: held.overview.statement,
      images: overviewImages(widths),
    },
    media: held.media,
  });
  const json = Buffer.from(serializeData(data));
  const reader = readerFile(data, {
    sha256: createHash("sha256").update(json).digest("hex"),
    guide:
      guide &&
      guideText(guide.document, {
        locale: model.locale,
        titles: blockTitles(guide.text),
        figures: guideDiagrams(guide.entries),
        repository: model.repository,
      }),
  });
  const text = reader.toString("utf8");
  requireReaderIds(model, text);
  requireFaces(data);
  requireProjections(data, pageProjections(held.page, views));
  const { components, relations, groups } =
    /** @type {{ components: any[], relations: any[], groups: any[] }} */ (data.statements);
  const named = filesOf(model.id);
  return {
    data,
    counts: dataCounts(data),
    reader,
    statements: components.length + relations.length + groups.length,
    /** The three files of the pinned plates, by name, as the delivery holds them. */
    files: /** @type {Array<[string, Uint8Array]>} */ ([
      [MODEL, held.loaded.content],
      [named.data, json],
      [named.reader, reader],
    ]),
  };
}
