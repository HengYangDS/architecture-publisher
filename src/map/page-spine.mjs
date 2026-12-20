/**
 * The spine every page carries: its title, conclusion, the overview drawn from the model's statement and the index
 * of its views and parts, from one namespace of addresses; the composition of a guide under it; and the check of
 * the delivered page against the model. The generated draft and the guide's composed draft both call this module,
 * so the two carriers cannot differ.
 */
import { SPACE } from "../breaks.mjs";
import { DEFAULT_LOCALE, sentences } from "../locale.mjs";
import { shortRevisions } from "../names.mjs";

/** Spaces between words, folded into one; no-break spaces keep their words together on the page too. */
const SPACES = new RegExp(`${SPACE.source}+`, "gu");
/** The longest text Archify's `/defs/short` holds: a heading, a label, a fact's key. */
const SHORT = 500;

/**
 * Model text with its spaces folded and trimmed, as a reader reads it.
 * @param {unknown} value
 */
const foldedPlain = (value) => String(value).replace(SPACES, " ").trim();

/**
 * Model text held to `/defs/short`: its first 499 code points and an ellipsis when it is longer.
 * @param {unknown} value
 */
const cutPlain = (value) => {
  const points = Array.from(foldedPlain(value));
  return points.length <= SHORT
    ? points.join("")
    : `${points
        .slice(0, SHORT - 1)
        .join("")
        .trimEnd()}…`;
};

/**
 * Model text in the explainer's inline language: markup characters escaped, spaces folded.
 * shortcut: Archify's table cell reader toggles inline code on every backtick, even an escaped one, so model text
 * with an odd count of backticks in a table cell fails to parse; no published model text holds a backtick, upgrade
 * when one does.
 * @param {unknown} value
 */
export const text = (value) => foldedPlain(value).replace(/[\\`*<>[\]|]/gu, "\\$&");

/** Model text as a quoted directive argument or header cell. */
export const quoted = (value) => JSON.stringify(text(value));

/** Model text for an argument Archify sets as plain text, such as a source's title. */
export const plain = (value) => JSON.stringify(foldedPlain(value));

/**
 * Model text as a link's label: Archify ends a label at the first `]`, even an escaped one, so a value holding
 * one is set plain rather than as a link that fails to parse.
 * @param {unknown} value @param {string} target
 */
export const link = (value, target) => {
  const shown = text(value);
  return String(value).includes("]") ? shown : `[${shown}](${target})`;
};

/**
 * The page's summary: the model's summary, or the words' overview of its title when it states none.
 * @param {any} model @param {any[]} views @param {import("../locale.mjs").Words} words
 */
export const pageSummary = (model, views, words) =>
  model.summary ?? words.overview(model.title, views.length);

/**
 * A view's plate number as a link to its address, or empty when the view carries no plate.
 * @param {string | undefined} view
 * @param {Readonly<Record<string, string>>} plates
 * @param {(key: string) => string} id
 * @param {import("../locale.mjs").Words} words
 */
const plateLink = (view, plates, id, words) =>
  view !== undefined && plates[view] !== undefined
    ? `[${text(`${words.plate} ${plates[view]}`)}](#${id(`view-${view}`)})`
    : "";

/**
 * Model text held to `/defs/short`, escaped for the explainer's inline language.
 * @param {unknown} value
 */
const short = (value) => text(cutPlain(value));

/**
 * A directive line's `key=value` arguments, read as Archify's parser reads them: a value in single or double quotes
 * holds spaces, and a backslash escapes only the quote that opened the value and itself.
 * @param {string} line
 */
export function argumentsOf(line) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const [, key, double, single, bare] of line.matchAll(
    /([^\s=]+)=(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|(\S*))/gu,
  ))
    out[key] =
      bare ??
      (double !== undefined
        ? double.replace(/\\(["\\])/gu, "$1")
        : single.replace(/\\(['\\])/gu, "$1"));
  return out;
}

/**
 * The page's scope sentence: the model's scope, limits and editors, in the model's own language.
 * @param {any} model
 * @param {import("../locale.mjs").Words} words
 */
export function pageScope(model, words) {
  return sentences(
    words,
    [
      shortRevisions(model.scope),
      ...(model.limits ?? []).map(shortRevisions),
      (model.editors ?? []).length ? words.editors(model.editors.map(({ name }) => name)) : null,
    ]
      .filter(Boolean)
      .map(String),
  );
}

/**
 * A view's heading: a view that asks the model's own question, as an overview often does, is titled with its
 * title, so that the panel does not repeat the page heading.
 * @param {any} model
 * @param {any} view
 */
export const viewHeading = (model, view) =>
  view.question === model.question ? view.title : view.question;

/**
 * Every address the spine takes, in one namespace and in one order, before Archify makes them valid ids: the
 * overview's panels, steps and further-course stations, the index and its blocks, each view's address and each
 * part's.
 * @param {any} model
 * @param {any[]} views
 */
export function spineKeys(model, views) {
  /** @type {string[]} */
  const keys = [];
  const overview = model.overview;
  if (overview) {
    keys.push("overview", "overview-steps");
    for (let index = 0; index < overview.course.steps.length; index += 1)
      keys.push(`overview-step-${index + 1}`);
    for (const [index, block] of (overview.blocks ?? []).entries()) {
      keys.push(`overview-${index + 1}`);
      if (block.stations) {
        keys.push(`overview-${index + 1}-steps`);
        for (let order = 0; order < block.stations.length; order += 1)
          keys.push(`overview-${index + 1}-step-${order + 1}`);
      }
    }
  }
  keys.push("index", "index-views", "index-parts");
  for (const view of views) keys.push(`view-${view.id}`);
  for (const component of model.components) keys.push(`part-${component.id}`);
  return keys;
}

/**
 * A point's name: its label, or the model's label of the part it is.
 * @param {any} model
 * @param {any} point
 */
function pointName(model, point) {
  if (point.label !== undefined) return point.label;
  const part = model.components.find(({ id }) => id === point.part);
  return part?.label ?? point.part ?? "";
}

/**
 * The names the overview's courses give their points: each point's id and printed name, for the lines, stretches,
 * spurs, passes and further courses that name them by id.
 * @param {any} model
 * @param {any} overview
 */
function overviewNames(model, overview) {
  const names = new Map();
  const register = (point) => {
    if (point.id !== undefined && !names.has(point.id))
      names.set(point.id, pointName(model, point));
  };
  for (const step of overview.course.steps) {
    register(step);
    for (const station of step.stations ?? []) {
      if (station.branches) for (const branch of station.branches) register(branch);
      else register(station);
    }
  }
  for (const spur of overview.course.spurs ?? []) register(spur);
  for (const block of overview.blocks ?? [])
    if (block.stations) for (const station of block.stations) register(station);
  return new Map([...names].map(([id, name]) => [id, text(name)]));
}

/**
 * The overview's panels, drawn from the model's statement: the claim as one panel `{#overview}` holding the lead,
 * the course text, the course as steps and the course's lines, parallel stretches, spurs and passes as facts; then
 * each block the statement states after the course as its own panel `{#overview-1}` onward. Every plate number is
 * a link to the view's address. A model that states no overview has no panel.
 * @param {any} model
 * @param {(key: string) => string} id the spine's addresses
 * @param {Readonly<Record<string, string>>} plates each view's plate number, by view id
 * @param {import("../locale.mjs").Words} words
 */
export function overviewPanels(model, id, plates, words) {
  const overview = model.overview;
  if (!overview) return [];
  const names = overviewNames(model, overview);
  const named = (ref) => names.get(ref) ?? text(ref);
  const plate = (view) => plateLink(view, plates, id, words);
  const titled = (point) =>
    [text(pointName(model, point)), plate(point.view)].filter(Boolean).join(" ");
  const noted = (head, note) => (note === undefined ? head : `${head}${words.colon}${text(note)}`);
  const pointText = (point) => noted(titled(point), point.note);
  const stationText = (station) =>
    station.branches ? station.branches.map(pointText).join(words.comma) : pointText(station);
  const stepRow = (key, step) => {
    const detail = [
      step.note !== undefined ? text(step.note) : "",
      step.text !== undefined ? text(step.text) : "",
      ...(step.stations ?? []).map(stationText),
    ]
      .filter(Boolean)
      .join(words.semicolon);
    return detail
      ? `| ${id(key)} | ${titled(step)} | ${detail} |`
      : `| ${id(key)} | ${titled(step)} |`;
  };
  const factRow = (key, value) => `| ${short(key)} | ${value} |`;

  const course = overview.course;
  /** @type {string[]} */
  const courseFacts = [];
  for (const line of course.lines ?? [])
    courseFacts.push(
      factRow(`${named(line.from)} → ${line.to.map(named).join(words.comma)}`, text(line.label)),
    );
  for (const stretch of course.parallel ?? [])
    courseFacts.push(
      factRow(
        `${named(stretch.from)} → ${named(stretch.to)}`,
        Array.isArray(stretch.tracks)
          ? stretch.tracks.map(text).join(words.comma)
          : String(stretch.tracks),
      ),
    );
  for (const spur of course.spurs ?? [])
    courseFacts.push(factRow(words.at(named(spur.at)), noted(titled(spur), spur.note)));
  for (const pass of course.passes ?? [])
    courseFacts.push(factRow(words.after(named(pass.after)), text(pass.label)));

  /** @type {string[]} */
  const panels = [
    [
      `## ${short(overview.claim)} {#${id("overview")}}`,
      "",
      [
        text(overview.lead),
        ...(course.text !== undefined ? [text(course.text)] : []),
        [
          `@steps id=${id("overview-steps")}`,
          ...course.steps.map((step, index) => stepRow(`overview-step-${index + 1}`, step)),
        ].join("\n"),
        ...(courseFacts.length ? [["@facts", ...courseFacts].join("\n")] : []),
      ].join("\n\n"),
    ].join("\n"),
  ];

  for (const [index, block] of (overview.blocks ?? []).entries()) {
    const key = `overview-${index + 1}`;
    const number = plate(block.view);
    /** @type {string[]} */
    const sections = [];
    if (block.stations) {
      // A further course: its stations as steps, its pass and aside as facts, its note and text as prose.
      if (block.note !== undefined) sections.push(text(block.note));
      sections.push(
        [
          `@steps id=${id(`${key}-steps`)}`,
          ...block.stations.map((station, order) => stepRow(`${key}-step-${order + 1}`, station)),
        ].join("\n"),
      );
      /** @type {string[]} */
      const furtherFacts = [];
      if (block.pass)
        furtherFacts.push(factRow(words.after(named(block.pass.after)), text(block.pass.label)));
      if (block.aside)
        furtherFacts.push(factRow(words.at(named(block.aside.from)), text(block.aside.label)));
      if (furtherFacts.length) sections.push(["@facts", ...furtherFacts].join("\n"));
      if (block.text !== undefined) sections.push(text(block.text));
    } else if (block.items) {
      sections.push(
        ["@facts", ...block.items.map(([term, value]) => factRow(term, text(value)))].join("\n"),
      );
      if (block.text !== undefined) sections.push(text(block.text));
    } else if (block.columns) {
      // A table of two or more columns is set as a Markdown table; one column as facts.
      sections.push(
        block.columns.length > 1
          ? [
              `| ${block.columns.map(short).join(" | ")} |`,
              `| ${block.columns.map(() => "---").join(" | ")} |`,
              ...block.rows.map(
                (row) => `| ${[short(row[0]), ...row.slice(1).map(text)].join(" | ")} |`,
              ),
            ].join("\n")
          : ["@facts", ...block.rows.map((row) => factRow(block.columns[0], text(row[0])))].join(
              "\n",
            ),
      );
      if (block.text !== undefined) sections.push(text(block.text));
    } else if (block.lists) {
      for (const list of block.lists) {
        // A list's title as a paragraph; a title ending in an escaped asterisk cannot close strong emphasis.
        const title = text(list.title);
        sections.push(title.endsWith("\\*") ? title : `**${title}**`);
        sections.push(
          ["@facts", ...list.items.map(([term, value]) => factRow(term, text(value)))].join("\n"),
        );
      }
      if (block.text !== undefined) sections.push(text(block.text));
    } else if (block.text !== undefined) {
      sections.push(text(block.text));
    }
    panels.push(
      [
        `## ${short(block.title)}${number ? ` ${number}` : ""} {#${id(key)}}`,
        "",
        sections.join("\n\n"),
      ].join("\n"),
    );
  }
  return panels;
}

/**
 * The index: one panel `{#index}` with two comparisons, the views (each view's heading and its plate number as a
 * link) and the parts (each part's label, its kind and the plate numbers of the views that draw it). On a generated
 * page the view's panel holds `{#view-<id>}` and the index row links to it; on a guide page the index row itself
 * carries `{#view-<id>}`. Every part's row carries `{#part-<id>}` on both.
 * @param {any} model
 * @param {any[]} views
 * @param {(key: string) => string} id the spine's addresses
 * @param {Readonly<Record<string, string>>} plates each view's plate number, by view id
 * @param {import("../locale.mjs").Words} words
 * @param {{ guide?: boolean }} [options]
 */
export function indexPanel(model, views, id, plates, words, { guide = false } = {}) {
  const plate = (view) => plateLink(view, plates, id, words) || "—";
  const viewRows = views.map((view) => {
    const address = id(`view-${view.id}`);
    const label = guide
      ? `${text(viewHeading(model, view))} {#${address}}`
      : link(viewHeading(model, view), `#${address}`);
    return `| ${label} | ${plate(view.id)} |`;
  });
  const kind = (component) =>
    component.kind ? text(model.kinds?.[component.kind]?.label ?? component.kind) : "—";
  const partRows = model.components.map((component) => {
    const numbers = views
      .filter((view) => view.components.some(({ id: part }) => part === component.id))
      .map((view) => plate(view.id))
      .filter((link) => link !== "—")
      .join(words.comma);
    return `| ${short(component.label)} {#${id(`part-${component.id}`)}} | ${kind(component)} | ${numbers || "—"} |`;
  });
  return [
    `## ${text(words.index)} {#${id("index")}}`,
    "",
    `@comparison id=${id("index-views")} label=${quoted(words.view)} columns=${quoted(words.plates)}`,
    ...viewRows,
    "",
    `@comparison id=${id("index-parts")} label=${quoted(words.component)} columns=${quoted([words.kind, words.plates].join(","))}`,
    ...partRows,
  ].join("\n");
}

/**
 * The first cell of a directive's or a table's row, as Archify's cell reader finds it: the leading pipe and the
 * width prefix `||` dropped, an escaped pipe kept in the cell.
 * @param {string} line
 */
function firstCell(line) {
  let value = line.trim();
  if (/^\|\|\s/u.test(value)) value = value.slice(1);
  value = value.slice(1);
  let cell = "";
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === "\\" && (value[index + 1] === "|" || value[index + 1] === "\\")) {
      cell += value[++index];
      continue;
    }
    if (char === "|") break;
    cell += char;
  }
  return cell.trim();
}

/**
 * The `{#id}` addresses that end the first cell of each row.
 * @param {string[]} rows
 */
const namedCells = (rows) =>
  rows.flatMap((row) => {
    const named = /\{#([^}\s]+)\}\s*$/u.exec(firstCell(row));
    return named ? [named[1]] : [];
  });

/**
 * The addresses a guide's draft names itself: its panels' headings, its directives' ids and source names, the item
 * ids of its steps, and the row labels of its comparisons and Markdown tables, read as Archify's parser reads them.
 * @param {string} draft
 */
function draftIds(draft) {
  /** @type {string[]} */
  const ids = [];
  const lines = draft.split(/\r?\n/u);
  let fence = "";
  for (let at = 0; at < lines.length; at += 1) {
    const trimmed = lines[at].trim();
    if (fence) {
      if (trimmed === fence) fence = "";
      continue;
    }
    const marker = /^(`{3,}|~{3,})/u.exec(trimmed)?.[1];
    if (marker) {
      fence = marker;
      continue;
    }
    if (/^##\s/u.test(trimmed)) {
      const named = /\{#([^}\s]+)\}\s*$/u.exec(trimmed);
      if (named) ids.push(named[1]);
      continue;
    }
    if (trimmed.startsWith("@")) {
      const name = trimmed.split(/\s/u, 1)[0];
      if (name === "@source") {
        const positional = trimmed.split(/\s+/u)[1] ?? "";
        if (positional && !positional.includes("=")) ids.push(`source-${positional}`);
        continue;
      }
      const { id } = argumentsOf(trimmed);
      if (id) ids.push(id);
      let next = at + 1;
      const rows = [];
      while (
        next < lines.length &&
        lines[next].trim() &&
        !/^(?:#{1,2}\s|@)/u.test(lines[next].trim())
      ) {
        rows.push(lines[next]);
        next += 1;
      }
      if (name === "@steps") ids.push(...rows.map(firstCell));
      else if (name === "@comparison") ids.push(...namedCells(rows));
      at = next - 1;
      continue;
    }
    if (trimmed.startsWith("|")) {
      const rows = [];
      while (at < lines.length && lines[at].trim().startsWith("|")) {
        rows.push(lines[at]);
        at += 1;
      }
      at -= 1;
      if (rows.length >= 3) ids.push(...namedCells(rows.slice(2)));
    }
  }
  return ids;
}

/**
 * The author's guide under the spine: the model's question as the page's title and its statement as the
 * conclusion, the author's reasons beside it, the model's scope before the author's own, the author's `@meta`
 * fields and `@source` lines, a last `@meta` naming the model's locale and pin, the overview and index panels,
 * then the author's heading as a panel `{#guide}` holding the introduction and the author's panels as written.
 * An address the spine would take from the author is suffixed through `id`.
 * @param {string} draft the guide's draft as the author wrote it
 * @param {any} model
 * @param {any[]} views the planned views
 * @param {Readonly<Record<string, string>>} plates each view's plate number, by view id
 * @param {import("../locale.mjs").Words} words
 * @param {(key: string) => string} id the spine's addresses, with the author's own ids taken
 */
export function guideWithSpine(draft, model, views, plates, words, id) {
  const lines = draft.split(/\r?\n/u);
  // The first title line and the first panel line: what lies between is the head, and the panels from there on stay
  // as the author wrote them.
  let titleAt = -1;
  let panelAt = lines.length;
  let fence = "";
  for (let at = 0; at < lines.length; at += 1) {
    const trimmed = lines[at].trim();
    if (fence) {
      if (trimmed === fence) fence = "";
      continue;
    }
    const marker = /^(`{3,}|~{3,})/u.exec(trimmed)?.[1];
    if (marker) {
      fence = marker;
      continue;
    }
    if (titleAt === -1 && /^#\s/u.test(trimmed)) {
      titleAt = at;
      continue;
    }
    if (/^##\s/u.test(trimmed)) {
      panelAt = at;
      break;
    }
  }
  const authorTitle =
    titleAt === -1
      ? ""
      : lines[titleAt]
          .trim()
          .replace(/^#\s+/u, "")
          .replace(/\s+\{[^}]*\}\s*$/u, "")
          .trim();
  /** @type {string[]} */
  const intro = [];
  /** @type {string[]} */
  const reasons = [];
  /** @type {string[]} */
  const metas = [];
  /** @type {string[]} */
  const sources = [];
  /** @type {string[]} */
  const others = [];
  /** @type {string | null} */
  let authorScope = null;
  let span;
  let paragraph = /** @type {string[]} */ ([]);
  const flush = () => {
    if (paragraph.length) intro.push(paragraph.join("\n"));
    paragraph = [];
  };
  for (const line of lines.slice(titleAt + 1, panelAt)) {
    const trimmed = line.trim();
    if (!trimmed) {
      flush();
      continue;
    }
    if (trimmed.startsWith("@")) {
      flush();
      const name = trimmed.split(/\s/u, 1)[0];
      if (name === "@answer") {
        const args = argumentsOf(trimmed);
        if (args.scope !== undefined) authorScope = args.scope;
        if (args.span !== undefined) span = args.span;
      } else if (name === "@meta") metas.push(trimmed);
      else if (name === "@source") sources.push(trimmed);
      else others.push(trimmed);
      continue;
    }
    if (/^(?:[-*+]|\d+\.)\s/u.test(trimmed)) {
      flush();
      reasons.push(trimmed);
      continue;
    }
    paragraph.push(trimmed);
  }
  flush();

  const summary = text(pageSummary(model, views, words));
  const scope = sentences(
    words,
    [pageScope(model, words), ...(authorScope ? [authorScope] : [])].filter(Boolean),
  );
  const repository = model.repository?.url && model.repository?.revision ? model.repository : null;
  const declared = metas.map(argumentsOf);
  const named = (key) => declared.map((entry) => entry[key]).find((value) => value !== undefined);
  const pin = [
    `locale=${model.locale ?? DEFAULT_LOCALE}`,
    ...(repository
      ? [
          `repo_url=${JSON.stringify(repository.url)}`,
          `repo_revision=${repository.revision}`,
          ...(named("repo_provider") !== undefined
            ? [`repo_provider=${JSON.stringify(named("repo_provider"))}`]
            : []),
          ...(named("repo_link_mode") !== undefined
            ? [`repo_link_mode=${JSON.stringify(named("repo_link_mode"))}`]
            : []),
        ]
      : []),
  ].join(" ");
  const rest = lines.slice(panelAt).join("\n").trimEnd();
  const blocks = [
    `# ${text(model.question)} {#${id(`page-${model.id}`)}}`,
    summary,
    ...(reasons.length ? [reasons.join("\n")] : []),
    ...(scope
      ? [`@answer${span !== undefined ? ` span=${span}` : ""} scope=${quoted(scope)}`]
      : []),
    [...metas, `@meta ${pin}`, ...sources, ...others].join("\n"),
    ...overviewPanels(model, id, plates, words),
    indexPanel(model, views, id, plates, words, { guide: true }),
    `## ${authorTitle || text(model.title)} {#${id("guide")}}\n\n${intro.length ? intro.join("\n\n") : summary}`,
    ...(rest ? [rest] : []),
  ];
  return `${blocks.join("\n\n")}\n`;
}

/**
 * The addresses the composed guide takes: the author's own, which stay as written, then the spine's page, overview,
 * index, views and parts, suffixed where they would repeat one.
 * @param {string} draft the guide's draft as the author wrote it
 * @param {any} model
 * @param {any[]} views
 * @param {(ids: string[]) => Map<string, string>} archifyIds Archify's id maker
 */
export function guideIds(draft, model, views, archifyIds) {
  return archifyIds([...draftIds(draft), `page-${model.id}`, ...spineKeys(model, views), "guide"]);
}

/**
 * Read the delivered page back and hold it to the model: its title is the model's question and its description the
 * summary; when the model states an overview, the overview panel is titled with the claim; every view and part
 * address is an element id; each plate number is a link to the view's address; and when Archify verified the
 * sources at the model's revision, a source shows it. One problem for each check that fails.
 * @param {string} html the delivered page
 * @param {{ model: any, views: any[], plates: Readonly<Record<string, string>>, ids: Map<string, string>,
 *   words: import("../locale.mjs").Words, revision?: string | null }} expected
 * @returns {Array<{ code: "page_model_mismatch", path: string, message: string }>}
 */
export function checkPageModel(html, expected) {
  const { model, views, plates, ids, words, revision = null } = expected;
  /** @type {Array<{ code: "page_model_mismatch", path: string, message: string }>} */
  const problems = [];
  const failed = (path, message) => problems.push({ code: "page_model_mismatch", path, message });
  /** An attribute's value with its entities decoded. */
  const attribute = (raw) =>
    raw
      .replace(/&lt;/gu, "<")
      .replace(/&gt;/gu, ">")
      .replace(/&quot;/gu, '"')
      .replace(/&#39;/gu, "'")
      .replace(/&amp;/gu, "&");
  /** HTML to the reader's text: tags dropped, entities decoded, spaces folded. */
  const read = (fragment) =>
    attribute(String(fragment).replace(/<[^>]*>/gu, ""))
      .replace(/\s+/gu, " ")
      .trim();
  const element = (name) => html.includes(`id="${name}"`);
  const regex = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

  const title = /<h1>([\s\S]*?)<\/h1>/u.exec(html)?.[1];
  const question = foldedPlain(model.question);
  if (title === undefined || read(title) !== question)
    failed(
      "/title",
      `the page is not titled with the model's question ${JSON.stringify(question)}`,
    );

  // The description is an attribute holding the escaped summary as text; decoding its entities once is all it takes.
  const described = text(pageSummary(model, views, words));
  const description = /<meta name="description" content="([^"]*)">/u.exec(html)?.[1];
  if (description === undefined || foldedPlain(attribute(description)) !== described)
    failed("/summary", "the page does not describe itself with the model's summary");

  if (model.overview) {
    const overview = ids.get("overview");
    const start = overview === undefined ? -1 : html.indexOf(`id="${overview}"`);
    const heading = start === -1 ? undefined : /<h2>([\s\S]*?)<\/h2>/u.exec(html.slice(start))?.[1];
    const claim = cutPlain(model.overview.claim);
    if (overview === undefined || !element(overview))
      failed("/overview", "the page has no panel for the model's overview");
    else if (heading === undefined || read(heading) !== claim)
      failed("/overview", "the overview panel is not titled with the model's claim");
  }

  for (const view of views) {
    const address = ids.get(`view-${view.id}`);
    if (address === undefined || !element(address))
      failed(`/views/${view.id}`, `the page has no address for view ${view.id}`);
    const number = plates[view.id];
    if (number === undefined || address === undefined) continue;
    const link = new RegExp(
      `<a href="#${regex(address)}" data-block-ref="${regex(address)}">([^<]*)</a>`,
      "gu",
    );
    const label = foldedPlain(`${words.plate} ${number}`);
    if (![...html.matchAll(link)].some((match) => read(match[1]) === label))
      failed(`/views/${view.id}`, `no plate number links to view ${view.id}`);
  }
  for (const component of model.components) {
    const address = ids.get(`part-${component.id}`);
    if (address === undefined || !element(address))
      failed(`/parts/${component.id}`, `the page has no address for part ${component.id}`);
  }
  if (revision && !html.includes(` @ ${attribute(revision)}</code>`))
    failed("/sources/revision", `no source shows the model's revision ${revision}`);
  return problems;
}
