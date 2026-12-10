import {
  EARLIER_VERSIONS,
  MODEL_FORMAT,
  MODEL_VERSION,
  readModel,
  validateModel,
} from "../model/load.mjs";
import { refuse } from "../refusal.mjs";

/** The model versions whose shape changed: 1 cites a source catalog, 2 names its editors in a free-text attribution, 3 states its palette under `edition`. */
const {
  catalog: CATALOG_VERSION,
  attribution: ATTRIBUTION_VERSION,
  palette: PALETTE_VERSION,
} = EARLIER_VERSIONS;
/** The versions `migrate` reads and the one it writes, for the command line, which does not read the model. */
export const MIGRATION = Object.freeze({
  from: Object.freeze(Object.values(EARLIER_VERSIONS)),
  to: MODEL_VERSION,
});

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * A copy of an object with one key replaced in place, or left out when `entry` is null.
 * @param {Record<string, any>} object
 * @param {string} key
 * @param {[string, any] | null} entry
 */
function replaced(object, key, entry) {
  const out = {};
  for (const [name, value] of Object.entries(object)) {
    if (name !== key) out[name] = value;
    else if (entry) out[entry[0]] = entry[1];
  }
  return out;
}

/**
 * The fourth dye step of a palette a version 3 model stated: one step on along the ramp its three colours draw,
 * each channel never below the ink's, and the ink itself where the ramp has come to its floor. The author can
 * change the colour afterwards; the migration names it so that nothing is chosen silently.
 * @param {readonly string[]} dye the three `#rrggbb` steps, from new to old
 * @param {string} ink the palette's `#rrggbb` ink
 * @returns {string}
 */
function fourthDye(dye, ink) {
  const channels = (/** @type {string} */ hex) =>
    [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  const last = channels(dye[2]);
  const step = last.map((value, at) => value - channels(dye[1])[at]);
  const floor = channels(ink);
  const next = last.map((value, at) => Math.max(floor[at], value + step[at]));
  if (next.every((value, at) => value === last[at])) return ink;
  return `#${next.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Read a model of an earlier version and write it as the current one. A version 1 model's
 * components and relations cite a source catalog: each component then claims the files its
 * sources name, in their order, and each relation cites its sources' files; a file several
 * components cite stays with the first of them, and the result names it with the components that
 * no longer cite it. A version 1 or 2 model's attribution is replaced by the editors its author
 * declares beside it: the attribution is free text, so it is never parsed into names, and a model
 * that has one and declares no editors is refused. Every other field is kept where it was, and the
 * written model is validated.
 * @param {string} file
 */
export async function migrateModel(file) {
  const { parsed: model } = await readModel(file);
  if (
    !isRecord(model) ||
    model.format !== MODEL_FORMAT ||
    ![CATALOG_VERSION, ATTRIBUTION_VERSION, PALETTE_VERSION].includes(model.version)
  )
    refuse(
      "migrate_version_unsupported",
      `Only a version ${CATALOG_VERSION}, ${ATTRIBUTION_VERSION} or ${PALETTE_VERSION} ${MODEL_FORMAT} is migrated; this model is not one.`,
    );
  if (typeof model.attribution === "string" && model.editors === undefined)
    refuse(
      "attribution_not_migrated",
      `The model's attribution, "${model.attribution}", names no editors. Declare \`editors\` beside it, ` +
        "each with a name, move any provenance it states into the summary or limits, and migrate again.",
      [{ code: "attribution_not_migrated", path: "/attribution", message: model.attribution }],
    );
  if (model.version === PALETTE_VERSION) {
    // Version 3 stated the work's palette inside `edition`; the field is top level now, and
    // `edition` itself is gone. A version 3 palette dyed three age bands; the fourth band's
    // colour is one step on along the palette's own ramp, never darker than its ink, and the
    // written model names it.
    const edition = isRecord(model.edition) ? model.edition : {};
    let migrated = replaced(
      replaced(model, "version", ["version", MODEL_VERSION]),
      "edition",
      null,
    );
    if (edition.palette !== undefined) migrated = { ...migrated, palette: edition.palette };
    const stated = [];
    const palette = migrated.palette;
    if (
      isRecord(palette) &&
      Array.isArray(palette.dye) &&
      palette.dye.length === 3 &&
      typeof palette.ink === "string"
    ) {
      const colour = fourthDye(palette.dye, palette.ink);
      migrated = { ...migrated, palette: { ...palette, dye: [...palette.dye, colour] } };
      stated.push({ path: "/palette/dye/3", colour });
    }
    validateModel(migrated);
    return { model: migrated, moved: [], stated };
  }
  if (model.version === ATTRIBUTION_VERSION) {
    const migrated = replaced(
      replaced(model, "version", ["version", MODEL_VERSION]),
      "attribution",
      null,
    );
    validateModel(migrated);
    return { model: migrated, moved: [], stated: [] };
  }
  const catalog = isRecord(model.sources) ? model.sources : {};
  const problems = [];
  const pathsOf = (entry, where) =>
    (Array.isArray(entry.sources) ? entry.sources : []).flatMap((id, index) => {
      const source = catalog[id];
      if (isRecord(source) && typeof source.path === "string") return [source.path];
      problems.push({
        code: "migrate_source_unknown",
        path: `${where}/sources/${index}`,
        message: `names no source with a path`,
      });
      return [];
    });
  const owners = new Map();
  const moved = new Map();
  const components = (Array.isArray(model.components) ? model.components : []).map(
    (component, index) => {
      if (!isRecord(component)) return component;
      const files = [];
      for (const claim of pathsOf(component, `/components/${index}`)) {
        if (!owners.has(claim)) {
          owners.set(claim, component.id);
          files.push(claim);
        } else if (owners.get(claim) !== component.id) {
          const entry = moved.get(claim) ?? {
            path: claim,
            owner: owners.get(claim),
            components: [],
          };
          entry.components.push(component.id);
          moved.set(claim, entry);
        }
      }
      return replaced(component, "sources", files.length ? ["files", files] : null);
    },
  );
  const relations = (Array.isArray(model.relations) ? model.relations : []).map(
    (relation, index) => {
      if (!isRecord(relation)) return relation;
      const files = [...new Set(pathsOf(relation, `/relations/${index}`))];
      return replaced(relation, "sources", files.length ? ["files", files] : null);
    },
  );
  if (problems.length)
    refuse(
      "migrate_source_unknown",
      "The model cites sources its catalog does not hold.",
      problems,
    );
  let migrated = replaced(model, "version", ["version", MODEL_VERSION]);
  migrated = replaced(migrated, "attribution", null);
  migrated = replaced(migrated, "sources", null);
  migrated = replaced(migrated, "components", ["components", components]);
  migrated = replaced(migrated, "relations", ["relations", relations]);
  validateModel(migrated);
  return { model: migrated, moved: [...moved.values()], stated: [] };
}
