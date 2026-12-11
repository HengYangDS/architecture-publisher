import fs from "node:fs/promises";
import { guideSummary } from "./map/guide.mjs";
import {
  DEFAULT_WIDTH,
  MODEL,
  OVERVIEW_PAGE,
  figureFiles,
  filesOf,
  imageFile,
  pageName,
} from "./names.mjs";

/**
 * The manifest of a delivery: the record of one build, which names every file the delivery holds with its digest.
 * The summaries it is made of are the ones a check reports of the same plan, so both are written here once.
 */

export const DELIVERY_FORMAT = "architecture-publisher.delivery";
// Version 10 moved the plates from a top-level array to an object with `pages`, and their release and date from
// `edition` into that object; `platePages` reads both shapes.
export const DELIVERY_VERSION = 10;
/** The widths the plates' images are rendered at by default: the one whose image is named without its width. */
export const PNG_WIDTHS = Object.freeze([DEFAULT_WIDTH]);

/** The publisher's own version, recorded in every manifest. */
export async function publisherVersion() {
  const manifest = JSON.parse(
    await fs.readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  return manifest.version;
}

/**
 * The overview's page as an image at each width.
 * @param {readonly number[]} widths
 */
export const overviewImages = (widths) =>
  widths.map((width) => ({ width, file: imageFile(width, OVERVIEW_PAGE) }));

/** The overview's inputs and Typst's reading of them, for the manifest and the check. */
export function overviewSummary(model, overview) {
  return {
    statement: { sha256: overview.statement },
    house: overview.house,
    typst: overview.typst,
    date: overview.date,
    texts: overview.texts.length,
  };
}

export function viewSummary(view, plates) {
  const plate = plates.find((one) => one.views.includes(view.id));
  return {
    id: view.id,
    title: view.title,
    question: view.question,
    origin: view.origin,
    tiers: view.tiers?.map(({ id }) => id) ?? null,
    components: view.components.map(({ id }) => id),
    relations: view.relations.map(({ id }) => id),
    plate: plate?.page ?? null,
  };
}

/** One view's diagram on the interactive page: its shape and Archify's route measures. */
export function diagramSummary(diagram) {
  return {
    view: diagram.view,
    rows: diagram.rows,
    width: diagram.width,
    height: diagram.height,
    sides: diagram.sides,
    resided: diagram.resided,
    pinned: diagram.pinned,
    beside: diagram.beside,
    candidates: diagram.candidates,
    metrics: diagram.metrics,
  };
}

/**
 * A delivery's plates, its release and its date, read from either shape: the deliveries before version 10 recorded
 * the plates as a top-level array and the release and date on `edition`, and the current version records all three
 * on `plates`. The shape decides, not the version, because a version 9 manifest exists in both: one accessor reads
 * both, so a manifest of any version keeps its plates and its release.
 * @param {any} manifest
 */
export function platePages(manifest) {
  const plates = manifest?.plates ?? null;
  if (Array.isArray(plates)) {
    return {
      pages: plates,
      release: manifest.edition?.release ?? null,
      date: manifest.edition?.date ?? null,
    };
  }
  return {
    pages: Array.isArray(plates?.pages) ? plates.pages : [],
    release: plates?.release ?? null,
    date: plates?.date ?? null,
  };
}

/**
 * One plate's images, the two files of its figure set alone, its composition and measures, and the balance gates it
 * misses, for the manifest.
 */
export function plateSummary(plate, widths) {
  const name = pageName(plate);
  return {
    page: plate.page,
    views: plate.views,
    share: plate.share,
    reading: plate.reading,
    images: widths.map((width) => ({ width, file: imageFile(width, name) })),
    figures: figureFiles(name),
    composition: plate.composition,
    measures: plate.measures,
    ...(plate.misses.length ? { misses: plate.misses } : {}),
  };
}

/**
 * The manifest of one build, its keys in their order. The record of each cited file and the evidence of each
 * statement stand in the data, which the manifest names with its counts; the manifest keeps the binding's state
 * and the number of files it recorded.
 * @param {{
 *   prepared: any, chosen: { quality: string, png: readonly number[] },
 *   plates: any, page: any, booklet?: { pages: number, typst: string, house: string } | null,
 *   dated: { by: string }, publisher: string,
 *   supplies: { fonts: { sha256: string }, house: { sha256: string }, opentype: { sha256: string } },
 *   pinned: { counts: object, reader: Uint8Array, statements: number },
 *   artifacts: Array<{ path: string, bytes: number, sha256: string }>,
 * }} build what the build prepared, chose, typeset and delivered; the publisher's version; the supplies it
 *   verified; the pinned plates it wrote; and the digest records of every file staged
 */
export function deliveryManifest(build) {
  const { prepared, chosen, plates, page, booklet, dated, pinned } = build;
  const { fonts, house, opentype } = build.supplies;
  const { overview, model } = prepared;
  const files = filesOf(model.id);
  return {
    format: DELIVERY_FORMAT,
    version: DELIVERY_VERSION,
    publisher: { name: "architecture-publisher", version: build.publisher },
    model: {
      id: prepared.model.id,
      title: prepared.model.title,
      locale: prepared.model.locale,
      file: MODEL,
      sha256: prepared.loaded.sha256,
      bytes: prepared.loaded.bytes,
    },
    repository: prepared.model.repository,
    quality: chosen.quality,
    media: prepared.media,
    style: prepared.styleRecord,
    sources: { state: prepared.binding.state, count: prepared.binding.records.length },
    supplies: {
      fonts: fonts.sha256,
      house: house.sha256,
      opentype: opentype.sha256,
      icons: prepared.icons.supplySha256,
      ...(page ? { archify: page.supplySha256 } : {}),
    },
    views: prepared.views.map((view) => viewSummary(view, prepared.plates)),
    plates: plates
      ? {
          file: files.plates,
          pageCount: plates.pages,
          typst: plates.typst,
          house: plates.house,
          release: prepared.commit?.release ?? null,
          date: prepared.commit?.date ?? null,
          dated: dated.by,
          ...(overview ? { image: overviewImages(chosen.png).map(({ file }) => file) } : {}),
          pages: prepared.plates.map((plate) => plateSummary(plate, chosen.png)),
        }
      : null,
    ...(booklet
      ? {
          booklet: {
            file: files.booklet,
            pages: booklet.pages,
            typst: booklet.typst,
            house: booklet.house,
          },
        }
      : {}),
    page:
      !page || !prepared.page
        ? null
        : prepared.page.kind === "guide"
          ? {
              file: files.page,
              quality: page.receipt.quality,
              gates: page.receipt.gates,
              guide: guideSummary(prepared.page),
            }
          : {
              file: files.page,
              quality: page.receipt.quality,
              gates: page.receipt.gates,
              diagrams: prepared.page.diagrams.map(diagramSummary),
              withheld: prepared.page.withheld,
            },
    ...(overview ? { overview: overviewSummary(prepared.model, overview) } : {}),
    data: { file: files.data, ...pinned.counts },
    reader: { file: files.reader, bytes: pinned.reader.length, statements: pinned.statements },
    artifacts: build.artifacts,
  };
}
