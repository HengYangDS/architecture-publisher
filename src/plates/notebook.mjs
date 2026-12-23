import { generalNotesOf } from "./notes-of.mjs";
import { footOf, kindsOf } from "./swiss.mjs";

/**
 * The notebook page's record: the view's summary as a short note (its first sentence, the rest is not drawn: a sticky
 * note is a memo, not a paragraph); the plate's line; the labels of its key; its kinds, each drawn with its count
 * and its category; and the facts of its foot.
 */
export function notebookOf({
  plate,
  number,
  total,
  model,
  drawn,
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
    emphasis: words.notebook.emphasis,
    kinds: kindsOf(model, drawn),
    foot: footOf({ model, release, short, date, publisher }),
  };
}
