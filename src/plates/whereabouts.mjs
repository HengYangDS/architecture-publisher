/**
 * The repository's structure page's record: where each part's files stand in the repository at the pin, drawn from
 * the measured facts alone. Rows are the directories that hold a part's files and the ancestors that fork to them;
 * columns are the parts that own files, ordered by the row of their largest directory; a cell is the bytes a part
 * places directly in a directory. No checkout, or no part owning a file, gives no page.
 */

/**
 * Bytes as KB of 1,000 bytes: this page's own rule, one decimal below 10,000 bytes (rounded in whole tenths so
 * that a half rounds up whatever the binary fraction) and the nearest whole KB from 10,000 bytes.
 * @param {number} bytes
 */
function kbText(bytes) {
  if (bytes >= 10000) return String(Math.round(bytes / 1000));
  const tenths = Math.round(bytes / 100);
  return tenths % 10 === 0 ? String(tenths / 10) : `${Math.floor(tenths / 10)}.${tenths % 10}`;
}

/** The directory that holds a file directly, with its trailing slash, or "" at the repository's root. */
const directoryOf = (/** @type {string} */ path) => {
  const at = path.lastIndexOf("/");
  return at < 0 ? "" : path.slice(0, at + 1);
};

/** Every ancestor directory of a directory, outermost first, each with its trailing slash. */
const ancestorsOf = (/** @type {string} */ directory) => {
  const parts = directory.split("/").filter(Boolean);
  return parts.slice(0, -1).map((_, index) => `${parts.slice(0, index + 1).join("/")}/`);
};

/**
 * @typedef {{
 *   rows: ReadonlyArray<{ label: string, depth: number, group: boolean, shared: string | null }>,
 *   parts: ReadonlyArray<{ id: string, label: string, totals: string, directories: string }>,
 *   cells: Array<{ row: number, part: number, bytes: number, kb: string, dark: boolean }>,
 *   scale: number,
 *   title: string, lead: string, directory: string,
 *   legend: Array<{ mark: "bar" | "dark" | "line" | "shared", text: string }>,
 * }} Whereabouts
 */

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./whereabouts-words.mjs").WhereaboutsWords} words
 * @returns {Whereabouts | null}
 */
export function whereaboutsOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Array<{ component: any, part: any, byDirectory: Map<string, number>, order: number }>} */
  const owned = [];
  for (const component of model.components) {
    if (component.group) continue;
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    /** @type {Map<string, number>} */
    const byDirectory = new Map();
    for (const file of part.files) {
      const directory = directoryOf(file.path);
      byDirectory.set(directory, (byDirectory.get(directory) ?? 0) + file.bytes);
    }
    owned.push({ component, part, byDirectory, order: owned.length });
  }
  if (!owned.length) return null;
  // The directories that hold files, and the ancestors that fork to them (two or more branches lead to a holding
  // directory); an ancestor of one branch is folded into its descendant's label.
  const holding = new Set(owned.flatMap(({ byDirectory }) => [...byDirectory.keys()]));
  const ancestors = new Set([...holding].flatMap((directory) => ancestorsOf(directory)));
  /** @type {Map<string, Set<string>>} */
  const branches = new Map();
  for (const directory of [...holding, ...ancestors]) {
    for (const one of ancestorsOf(directory)) {
      const next = `${directory.slice(one.length).split("/")[0]}/`;
      if (!branches.has(one)) branches.set(one, new Set());
      branches.get(one)?.add(next);
    }
  }
  const shown = [
    ...holding,
    ...[...ancestors].filter((one) => !holding.has(one) && (branches.get(one)?.size ?? 0) >= 2),
  ].sort();
  /** @type {Map<string, number>} */
  const index = new Map(shown.map((one, at) => [one, at]));
  /** The shown ancestors of a row, outermost first; a shown root stands above every other row. */
  const above = (/** @type {string} */ directory) => [
    ...(directory !== "" && index.has("") ? [""] : []),
    ...ancestorsOf(directory).filter((one) => index.has(one)),
  ];
  const rows = shown.map((directory) => {
    const shownAbove = above(directory);
    const parent = shownAbove.at(-1) ?? "";
    const group = !holding.has(directory);
    let label = directory === "" ? "/" : directory.slice(parent.length);
    if (!group && directory !== "" && label.endsWith("/")) label = label.slice(0, -1);
    const parts = owned.filter(({ byDirectory }) => byDirectory.has(directory)).length;
    return {
      label,
      depth: shownAbove.length,
      group,
      shared: parts >= 2 ? words.parts(parts) : null,
    };
  });
  const columns = owned.map((entry) => {
    const cells = [...entry.byDirectory.entries()]
      .map(([directory, bytes]) => ({ directory, bytes }))
      .sort((a, b) => (a.directory < b.directory ? -1 : a.directory > b.directory ? 1 : 0));
    const largest = cells.reduce((best, cell) => (cell.bytes > best.bytes ? cell : best));
    return { ...entry, cells, largest };
  });
  columns.sort(
    (a, b) =>
      /** @type {number} */ (index.get(a.largest.directory)) -
        /** @type {number} */ (index.get(b.largest.directory)) ||
      b.largest.bytes - a.largest.bytes ||
      a.order - b.order,
  );
  const parts = columns.map(({ component, part, cells }) => ({
    id: component.id,
    label: component.label,
    totals: `${kbText(part.bytes)} KB · ${words.files(part.files.length)}`,
    directories: words.directories(cells.length),
  }));
  /** @type {Whereabouts["cells"]} */
  const cells = [];
  let scale = 0;
  for (const [part, column] of columns.entries()) {
    for (const cell of column.cells) {
      scale = Math.max(scale, cell.bytes);
      cells.push({
        row: /** @type {number} */ (index.get(cell.directory)),
        part,
        bytes: cell.bytes,
        kb: kbText(cell.bytes),
        dark: cell.directory === column.largest.directory,
      });
    }
  }
  /** @type {Whereabouts["legend"]} */
  const legend = [{ mark: "bar", text: words.legend.bar }];
  // The legend names the dark bar only when some bar is drawn, the line only when a part stands in two or more
  // directories, and the count of parts only when a row is shared.
  if (scale > 0) legend.push({ mark: "dark", text: words.legend.dark });
  if (columns.some((column) => column.cells.length > 1))
    legend.push({ mark: "line", text: words.legend.line });
  if (rows.some((row) => row.shared !== null))
    legend.push({ mark: "shared", text: words.legend.shared });
  return {
    title: words.title,
    lead: words.lead,
    directory: words.directory,
    rows,
    parts,
    cells,
    scale,
    legend,
  };
}
