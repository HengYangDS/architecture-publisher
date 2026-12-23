import { generalNotesOf } from "./notes-of.mjs";
import { footOf } from "./swiss.mjs";

/**
 * The notebook page's record: the view's summary as a short note (its first sentence, the rest is not drawn: a sticky
 * note is a memo, not a paragraph); the plate's line; its key's title; and the facts of its foot.
 */
export function notebookOf({
  plate,
  number,
  total,
  model,
  words,
  release,
  short,
  date,
  publisher,
}) {
  return {
    note: generalNotesOf(plate.summary ?? null, model.locale)[0] ?? null,
    plate: words.notebook.plate(number, total),
    key: words.notebook.key,
    foot: footOf({ model, release, short, date, publisher }),
  };
}
