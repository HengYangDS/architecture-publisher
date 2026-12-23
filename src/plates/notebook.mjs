import { generalNotesOf } from "./notes-of.mjs";
import { footOf, kindsOf } from "./swiss.mjs";

/**
 * The notebook page's record: the view's summary, the sentences the sticky note holds; its key, each kind drawn
 * with its count and its category; and the facts of its foot.
 */
export function notebookOf({ plate, model, drawn, release, short, date, publisher }) {
  return {
    summary: generalNotesOf(plate.summary ?? null, model.locale),
    kinds: kindsOf(model, drawn),
    foot: footOf({ model, release, short, date, publisher }),
  };
}
