import { fillRoleOf, presentation } from "../kinds.mjs";
import { generalNotesOf } from "./notes-of.mjs";

/**
 * The Swiss page's record: the view's statements, the sentences of its summary; its three counts, the parts the
 * plate draws, the relations its figure draws and the paths those parts claim at the pin; its key, each kind drawn
 * with its count and its category; and the facts of its foot.
 */
/**
 * The kinds a plate draws, each with its count and the fill role its category takes: every card the plate draws
 * counts under its kind, a group's under the group's and a kindless one under the kindless label, in the house's
 * kind order and the order they first stand in after it.
 */
export function kindsOf(/** @type {any} */ model, /** @type {string[]} */ drawn) {
  const rank = new Map(model.kinds.map((/** @type {any} */ kind, at) => [kind.id, at]));
  const kinds = new Map();
  for (const id of drawn) {
    const component = model.components.find((/** @type {any} */ one) => one.id === id);
    if (!component) continue;
    const look = presentation(model, component);
    const key = `${look.kind}\u0000${look.label}`;
    const one = kinds.get(key) ?? {
      label: look.label,
      category: look.category,
      fill: fillRoleOf(look.category),
      count: 0,
      rank: rank.get(look.kind) ?? model.kinds.length,
    };
    one.count += 1;
    kinds.set(key, one);
  }
  return [...kinds.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(({ label, category, fill, count }) => ({ label, category, fill, count }));
}

/** The facts of a page's foot: the work and its release, the revision, the date and the publisher's line. */
export function footOf(/** @type {any} */ { model, release, short, date, publisher }) {
  return {
    work: `${model.title}${release ? ` ${release}` : ""}`,
    revision: short,
    date,
    publisher: `Architecture Publisher ${publisher}`,
    license: model.license ?? null,
  };
}

export function swissOf({ plate, model, words, facts, drawn, release, short, date, publisher }) {
  const owned = new Set();
  for (const id of drawn) {
    const group = model.groups.find((/** @type {any} */ one) => one.id === id);
    for (const member of group ? group.members : [id])
      for (const path of facts.owned(member)) owned.add(path);
  }
  // A wire cut at a crossing is stroked in more runs than one, each naming the wire's relations: a relation counts
  // once.
  const relations = new Set(
    (plate.report?.paths ?? []).flatMap((path) => path.relations.map((one) => one.id)),
  ).size;
  return {
    statements: generalNotesOf(plate.summary ?? null, model.locale),
    counts: {
      parts: drawn.length,
      relations,
      paths: owned.size,
      labels: {
        parts: words.swiss.parts,
        relations: words.swiss.relations,
        paths: words.swiss.paths(short),
      },
    },
    kinds: kindsOf(model, drawn),
    foot: footOf({ model, release, short, date, publisher }),
  };
}
