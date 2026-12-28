/**
 * The opened part page's record: one part of the work opened on its files at the pin, drawn from the measured
 * facts and the model's statements alone. The parts are ranked by rule — among the components that own a file at
 * the pin, the one the most relations touch; ties go to the part more of those relations cite a file of, then the
 * part holding more bytes, then the model's order — and the page opens the first candidate, in that order, whose
 * page fits the body. The files stand grouped under their directory, each by its name alone; the relations that
 * touch the part and cite at least one of its files stand as boxes ordered by the mean position of the files they
 * cite, then the model's order. No checkout, or no component owning a file, gives no page.
 */

/**
 * @typedef {{ name: string, row: number }} OpenedFile
 * @typedef {{ path: string, files: OpenedFile[] }} OpenedGroup
 * @typedef {{ other: string, arrow: string, cited: number[] }} OpenedRelation
 * @typedef {{
 *   title: string, question: string, answer: string, groups: OpenedGroup[], relations: OpenedRelation[],
 *   legend: ReadonlyArray<{ mark: "dot" | "box", text: string }>,
 * }} Opened
 */

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./opened-words.mjs").OpenedWords} words
 * @returns {Opened[] | null} the candidates in the rule's order, or none without a checkout or files
 */
export function openedOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Map<string, any[]>} */
  const touching = new Map();
  for (const relation of model.relations) {
    for (const id of new Set([relation.from, relation.to])) {
      if (!touching.has(id)) touching.set(id, []);
      touching.get(id)?.push(relation);
    }
  }
  /** @type {Array<{ component: any, part: any, relations: any[], carried: number, order: number }>} */
  const owned = [];
  for (const component of model.components) {
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    const relations = touching.get(component.id) ?? [];
    const paths = new Set(part.files.map((/** @type {any} */ file) => file.path));
    const carried = relations.filter((/** @type {any} */ relation) =>
      (relation.files ?? []).some((/** @type {string} */ path) => paths.has(path)),
    ).length;
    owned.push({ component, part, relations, carried, order: owned.length });
  }
  if (!owned.length) return null;
  owned.sort(
    (a, b) =>
      b.relations.length - a.relations.length ||
      b.carried - a.carried ||
      b.part.bytes - a.part.bytes ||
      a.order - b.order,
  );
  /** @type {Map<string, string>} */
  const labels = new Map(model.components.map((/** @type {any} */ one) => [one.id, one.label]));
  const labelOf = (/** @type {string} */ id) => labels.get(id) ?? id;
  return owned.map(({ component, part, relations }) => {
    const files = [...part.files].sort((/** @type {any} */ a, /** @type {any} */ b) =>
      a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
    );
    /** @type {Map<string, number>} */
    const rowOf = new Map(files.map((file, at) => [file.path, at]));
    /** @type {OpenedGroup[]} */
    const groups = [];
    for (const [row, file] of files.entries()) {
      const at = file.path.lastIndexOf("/");
      const directory = at < 0 ? "/" : file.path.slice(0, at + 1);
      const name = at < 0 ? file.path : file.path.slice(at + 1);
      const last = groups.at(-1);
      if (last && last.path === directory) last.files.push({ name, row });
      else groups.push({ path: directory, files: [{ name, row }] });
    }
    const ordered = relations
      .map((relation, order) => {
        const leaves = relation.from === component.id;
        const otherId = leaves ? relation.to : relation.from;
        const cited = [
          ...new Set(
            /** @type {number[]} */ (
              (relation.files ?? [])
                .map((/** @type {string} */ path) => rowOf.get(path))
                .filter((/** @type {number | undefined} */ at) => at !== undefined)
            ),
          ),
        ].sort((a, b) => a - b);
        const mean = cited.length
          ? cited.reduce((sum, one) => sum + one, 0) / cited.length
          : Number.POSITIVE_INFINITY;
        return {
          order,
          mean,
          other: labelOf(otherId),
          arrow: leaves ? words.leaves(relation.label) : words.arrives(relation.label),
          cited,
        };
      })
      .filter((relation) => relation.cited.length > 0)
      .sort((a, b) => a.mean - b.mean || a.order - b.order);
    return {
      title: words.title(component.label),
      question: words.question,
      answer: words.answer({ files: files.length, relations: ordered.length }),
      groups,
      relations: ordered.map(({ other, arrow, cited }) => ({ other, arrow, cited })),
      legend: [
        { mark: "dot", text: words.legend.dot },
        { mark: "box", text: words.legend.box },
      ],
    };
  });
}
