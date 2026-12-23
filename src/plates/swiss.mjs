import { generalNotesOf } from "./notes-of.mjs";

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

/**
 * The Swiss page's record: the view's statements, the sentences of its summary; its three counts, the parts the plate
 * draws, the relations its figure draws and the paths those parts claim at the pin; and the facts of its foot.
 */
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
    foot: footOf({ model, release, short, date, publisher }),
  };
}
