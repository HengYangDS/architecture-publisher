/**
 * The repository's structure page's record: the directories that hold the parts' files at the pin as one tree of
 * boxes. A box is a directory; its chips are the labels of the parts that own a file anywhere under it; a directory
 * with one directory inside and no file of its own is drawn as one box with the child, named by the joined path.
 * No checkout, or no part owning a file, gives no page.
 */

/**
 * @typedef {{ label: string, chips: string[], children: Box[] }} Box
 * @typedef {{ title: string, question: string, answer: string, root: Box,
 *   legend: ReadonlyArray<{ mark: "box" | "chip", text: string }> }} Whereabouts
 */

/** Sort strings by code point, so the order does not vary by locale. */
const byText = (/** @type {string} */ a, /** @type {string} */ b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./whereabouts-words.mjs").WhereaboutsWords} words
 * @returns {Whereabouts | null}
 */
export function whereaboutsOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Map<string, { direct: Set<string>, children: Set<string> }>} */
  const nodes = new Map();
  const ensure = (/** @type {string} */ path) => {
    if (!nodes.has(path)) nodes.set(path, { direct: new Set(), children: new Set() });
    return /** @type {{ direct: Set<string>, children: Set<string> }} */ (nodes.get(path));
  };
  ensure("");
  let parts = 0;
  for (const component of model.components) {
    if (component.group) continue;
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    parts += 1;
    for (const file of part.files) {
      const at = file.path.lastIndexOf("/");
      const segments = at < 0 ? [] : file.path.slice(0, at).split("/");
      let parent = "";
      for (const segment of segments) {
        const path = parent ? `${parent}/${segment}` : segment;
        ensure(parent).children.add(path);
        parent = path;
      }
      ensure(parent).direct.add(component.label);
    }
  }
  if (!parts) return null;
  /** The labels of the parts that own a file anywhere under a node. */
  const subtree = (/** @type {string} */ path) => {
    const node = /** @type {{ direct: Set<string>, children: Set<string> }} */ (nodes.get(path));
    const labels = new Set(node.direct);
    for (const child of node.children) {
      for (const label of subtree(child)) labels.add(label);
    }
    return labels;
  };
  const cache = new Map();
  const labelsOf = (/** @type {string} */ path) => {
    if (!cache.has(path)) cache.set(path, subtree(path));
    return /** @type {Set<string>} */ (cache.get(path));
  };
  /** Build the box of a directory, merging a chain of single childless directories into its end. */
  const boxOf = (/** @type {string} */ path) => {
    let cur = path;
    while (cur !== "" && !nodes.get(cur)?.direct.size && nodes.get(cur)?.children.size === 1) {
      cur = /** @type {string} */ ([.../** @type {any} */ (nodes.get(cur)).children][0]);
    }
    const label =
      path === ""
        ? `${model.repository?.name ?? model.id}/`
        : cur === path
          ? `${cur.split("/").pop()}/`
          : `${cur}/`;
    const children = [.../** @type {any} */ (nodes.get(cur)).children]
      .map(boxOf)
      .sort((a, b) => byText(a.label, b.label));
    const chips = [...labelsOf(cur)].sort(byText);
    return { label, chips, children };
  };
  const root = boxOf("");
  let boxes = 0;
  let shared = 0;
  const count = (/** @type {Box} */ box) => {
    boxes += 1;
    if (box.chips.length >= 2) shared += 1;
    for (const child of box.children) count(child);
  };
  count(root);
  return {
    title: words.title,
    question: words.question,
    answer: words.answer({ parts, boxes, shared }),
    root,
    legend: [
      { mark: "box", text: words.legend.box },
      { mark: "chip", text: words.legend.chip },
    ],
  };
}
