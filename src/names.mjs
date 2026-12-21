import fs from "node:fs";

/**
 * The names of a delivery: the files a build and an acceptance write, the names the publisher forms for a page, a
 * plate and a revision, and the Typst release its pages are set with; and the names the publisher shares with the
 * house class, which a table beside this module states for both. Each is stated here or in the table once; a module
 * that writes, lists, reads or reports one takes it from here rather than forming it again. The unit imports no
 * other unit.
 */

/**
 * The Typst release the plates, the overview and the colophon page are set with; any other is refused. The package
 * states what it needs of its host in `engines` (Node.js and Typst), from which the operations reference's table of
 * what the publisher needs is written.
 */
export const TYPST_VERSION = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
).engines.typst;

/**
 * The table of the names the publisher shares with the house class: the directory the class is staged in and the
 * files staged beside it, the delivered file the class names too, the directory of the plates' figures, the labels
 * the class sets for the publisher to query, and what a plate's key begins with. The class reads the table where it
 * is staged beside it, by this file's own name, the one name that both the JavaScript and the Typst state.
 */
export const SHARED_FILE = new URL("./shared.json", import.meta.url);

/** A table beside this module, read once and read-only. */
const table = (/** @type {URL} */ file) =>
  JSON.parse(fs.readFileSync(file, "utf8"), (_key, value) =>
    value && typeof value === "object" ? Object.freeze(value) : value,
  );

/** The names of the table, read once and read-only. */
export const SHARED = table(SHARED_FILE);

/**
 * The files of a delivery, each with its name or pattern, when it is written and what it holds: the table beside
 * this module, from which the names below are taken and the operations reference's table is written; `DELIVERY`
 * maps each file's role to its name or pattern, `DELIVERY_ROWS` holds the rows.
 */
const DELIVERY_FILES = table(new URL("./delivery.json", import.meta.url));
export const DELIVERY = Object.freeze(
  Object.fromEntries(DELIVERY_FILES.files.map((row) => [row.role, row.name])),
);

/** The manifest, which names every other file a build delivers, with its digest. */
export const MANIFEST = DELIVERY.manifest;

/**
 * The model as the build read it, which a delivery carries in `data/`: the table states it. The plates' PDF
 * attaches the model by the plain name the shared table gives (`SHARED.delivered.model`), which is not this path.
 */
export const MODEL = DELIVERY.model;

/** The acceptance record, which an acceptance writes beside a build. */
export const ACCEPTANCE = DELIVERY.acceptance;

/** The record's detached signature, beside it when the reviewer signs. */
export const SIGNATURE = DELIVERY.signature;

/** The colophon page, which an acceptance sets beside a build. */
export const COLOPHON = DELIVERY.colophon;

/** The directory of the plates' page images. */
export const IMAGES = DELIVERY.plateImage.split("/")[0];

/** The directory of each plate's figure set alone. */
export const FIGURES = DELIVERY.figure.split("/")[0];

/** The directory of the delivered model, the pinned data and the reader file. */
export const DATA = DELIVERY.model.split("/")[0];

/** The roles of the files a delivery names by its model's id: the rows of the table whose pattern holds the id. */
const BY_ID = DELIVERY_FILES.files
  .filter((row) => row.name.includes("{id}"))
  .map((row) => row.role);

/**
 * The files a delivery names by its model's id, by role, in the table's order.
 * @param {string} id the model's id
 */
export const filesOf = (id) =>
  Object.freeze(
    Object.fromEntries(BY_ID.map((role) => [role, DELIVERY[role].replace("{id}", id)])),
  );

/**
 * The ids a model may not take: an id that names a file of its delivery as the delivery names a file whatever its
 * model, one a refusal can call, so that two of its files would share one name. Each with that name, the role of the
 * file the id names and the role of the file whose name it takes, in the table's order of the second.
 * @type {ReadonlyArray<{ id: string, file: string, role: string, takes: string }>}
 */
export const TAKEN = Object.freeze(
  DELIVERY_FILES.files
    .filter((fixed) => fixed.called && !DELIVERY[fixed.role].includes("{"))
    .flatMap((fixed) =>
      BY_ID.flatMap((role) => {
        const [before, after] = DELIVERY[role].split("{id}");
        const file = DELIVERY[fixed.role];
        const fits =
          file.length > before.length + after.length &&
          file.startsWith(before) &&
          file.endsWith(after);
        const id = file.slice(before.length, file.length - after.length);
        return fits ? [Object.freeze({ id, file, role, takes: fixed.role })] : [];
      }),
    ),
);

/**
 * A number as the plates set it, in two digits at least.
 * @param {number} number
 */
export const two = (number) => String(number).padStart(2, "0");

/** The number the overview's page takes, which no plate has: plates are numbered from 1. */
const OVERVIEW = 0;

/** The name of the overview's page among the plates' images: what it shows, with no plate's number. */
export const OVERVIEW_PAGE = "overview";

/**
 * The name of a plate's page among the plates' images and figures: `NN-<view>`.
 * @param {{ page: number, views: readonly string[] }} plate
 */
export const pageName = (plate) => `${two(plate.page)}-${plate.views.join("+")}`;

/**
 * Each view's plate number, by view id, as the plates set it.
 * @param {readonly { page: number, views: readonly string[] }[]} plates
 */
export const plateNumbersOf = (plates) =>
  Object.fromEntries(plates.flatMap((plate) => plate.views.map((view) => [view, two(plate.page)])));

/**
 * The width in pixels a page's image is rendered at unless the caller names its widths. The image at this width is
 * named without its width.
 */
export const DEFAULT_WIDTH = DELIVERY_FILES.defaultWidth;

/** The table's rows: each file's role, name or pattern, when it is written, what it holds and what a refusal calls it. */
export const DELIVERY_ROWS = DELIVERY_FILES.files;

/**
 * The image file of one page of the plates at one width.
 * @param {number} width
 * @param {string} name a page's name, `overview` or `NN-<view>`
 */
export const imageFile = (width, name) =>
  width === DEFAULT_WIDTH ? `${IMAGES}/${name}.png` : `${IMAGES}/${name}-${width}.png`;

/**
 * The two files of a plate's figure set alone, by format, in the order a delivery records them.
 * @param {string} name the plate's page name, `NN-<view>`
 * @returns {Array<{ format: "png" | "svg", file: string }>}
 */
export const figureFiles = (name) => [
  { format: "png", file: `${FIGURES}/${name}.png` },
  { format: "svg", file: `${FIGURES}/${name}.svg` },
];

/**
 * The label the plates find a plate's page by, of its number: the table's beginning of a key, then the number.
 * @param {number} page the plate's number
 */
export const plateKey = (page) => `${SHARED.key}${two(page)}`;

/** The label of the overview's page, which takes the number no plate has. */
export const OVERVIEW_KEY = plateKey(OVERVIEW);

/**
 * The number of the plate whose page a label finds.
 * @param {string} key a plate's key
 */
export const plateNumber = (key) => Number(key.slice(SHARED.key.length));

/**
 * The file a plate's figure is staged in beside the class, by which the plates' record names it to the class.
 * @param {number} page the plate's number
 */
export const stagedPlate = (page) => `${SHARED.plates}/${two(page)}.svg`;

/** The file the reading page's specimen is staged in beside the class, by which the record names it to the class. */
export const stagedSpecimen = () => `${SHARED.plates}/specimen.svg`;

/**
 * A revision as a reader is shown it: its first seven characters.
 * @param {string} revision
 */
export const shortRevision = (revision) => revision.slice(0, 7);

/**
 * Text as a reader is shown it: a hexadecimal run long enough to be a revision is cut to `shortRevision`, so a full
 * hash never runs inside a sentence. A list is shortened item by item; any other value is returned as it stands. Only
 * the prose a page prints is shortened; the model and the delivery's data keep the full value.
 * @param {string | readonly string[] | null | undefined} text
 */
export function shortRevisions(text) {
  if (Array.isArray(text)) return text.map(shortRevisions);
  if (typeof text !== "string") return text;
  return text.replace(/\b(?:[0-9a-f]{64}|[0-9a-f]{40})\b/giu, shortRevision);
}
