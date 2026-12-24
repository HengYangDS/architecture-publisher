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
 * Each part a plate draws, as the plates' facts give it: its id, its label, and the files it claims at the pin (a
 * group's members' files together, as its strip draws them).
 */
export function drawnParts({ model, facts, drawn }) {
  return drawn.map((id) => {
    const group = model.groups.find((/** @type {any} */ one) => one.id === id);
    const component = model.components.find((/** @type {any} */ one) => one.id === id);
    const files = [];
    for (const member of group ? group.members : [id]) files.push(...facts.owned(member));
    return { id, label: group?.label ?? component?.label ?? id, files };
  });
}

/**
 * The counts of a plate's figure: the parts it draws, the relations its wires draw and the paths those parts claim at
 * the pin. A wire cut at a crossing is stroked in more runs than one, each naming the wire's relations: a relation
 * counts once; a path two parts claim counts once.
 */
export function countsOf({ model, plate, facts, drawn }) {
  const parts = drawnParts({ model, facts, drawn });
  const owned = new Set(parts.flatMap(({ files }) => files));
  const relations = new Set(
    (plate.report?.paths ?? []).flatMap((/** @type {any} */ path) =>
      path.relations.map((/** @type {any} */ one) => one.id),
    ),
  ).size;
  return { parts: drawn.length, relations, paths: owned.size };
}

/**
 * The Swiss page's record: the view's statements, the sentences of its summary; its three counts, the parts the plate
 * draws, the relations its figure draws and the paths those parts claim at the pin; and the facts of its foot.
 */
export function swissOf({ plate, model, words, facts, drawn, release, short, date, publisher }) {
  return {
    statements: generalNotesOf(plate.summary ?? null, model.locale),
    counts: {
      ...countsOf({ model, plate, facts, drawn }),
      labels: {
        parts: words.swiss.parts,
        relations: words.swiss.relations,
        paths: words.swiss.paths,
      },
    },
    foot: footOf({ model, release, short, date, publisher }),
  };
}
