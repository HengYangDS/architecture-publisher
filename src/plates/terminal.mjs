import { HOUSE } from "../house.mjs";
import { two } from "../names.mjs";
import { countsOf, drawnParts, footOf } from "./swiss.mjs";

/**
 * A part's files as the terminal page's paths list prints them: the first file and how many more, or, where that is
 * longer than the column holds, its last two segments and how many more; a part that claims no file a dash.
 * @param {readonly string[]} files
 * @param {number} limit the most characters the column holds
 */
export function shortPaths(files, limit) {
  if (files.length === 0) return "—";
  const more = files.length > 1 ? ` +${files.length - 1}` : "";
  const first = files[0];
  if (first.length + more.length <= limit) return first + more;
  const tail = first.split("/").filter(Boolean).slice(-2).join("/");
  return `…/${tail}${first.endsWith("/") ? "/" : ""}${more}`;
}

/**
 * The terminal page's record: the line of the work's facts and the tag over the figure; the plate's place; the paths
 * list, each part the plate draws with its files at the pin; the counts of the status bar and the label of its accent
 * square; and the facts of its foot, whose licence the bar prints.
 */
export function terminalOf({
  plate,
  number,
  total,
  model,
  words,
  facts,
  drawn,
  release,
  short,
  date,
  publisher,
}) {
  const limit = HOUSE.styles.terminal.page.terminal.side.pathLimit;
  return {
    meta: [model.title, release, short, date].filter(Boolean).join(" / "),
    tag: model.title.toLowerCase(),
    plate: words.terminal.plate(number, total),
    sources: words.terminal.sources(short),
    paths: drawnParts({ model, facts, drawn }).map(({ label, files }, index) => ({
      number: two(index + 1),
      name: label,
      paths: shortPaths(files, limit),
    })),
    counts: {
      ...countsOf({ model, plate, facts, drawn }),
      labels: {
        parts: words.terminal.parts,
        relations: words.terminal.relations,
        paths: words.terminal.paths,
      },
    },
    // The accent's square marks the relation into the view's hub, named by the key's entry for it.
    hub: plate.legend.find((/** @type {any} */ one) => one.shape === "hub")?.label ?? null,
    foot: footOf({ model, release, short, date, publisher }),
  };
}
