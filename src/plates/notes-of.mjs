/**
 * A view's summary as a drawing sheet's general notes: one note a sentence of it, or a clause it sets apart with a
 * semicolon where the summary carries several facts in one sentence, each beginning with a capital and ending with a
 * full stop. A Chinese or Japanese sentence ends at its full-width stop, which no space follows, and after the closing
 * quote or bracket that stands against the stop, if any; any other language's sentences are the segments the locale's
 * sentence rules give, so an abbreviation such as "i.e." or "etc." does not end one. A sheet with no summary has no
 * notes.
 * @param {string | null} summary
 * @param {string} locale
 */
export function generalNotesOf(summary, locale) {
  if (!summary) return [];
  const han = locale.startsWith("zh") || locale.startsWith("ja");
  const stop = /[.!?。！？][”’」』）")\]]?$/u;
  const ends = han ? "。" : ".";
  const sentences = han
    ? summary.split(/(?<=[.!?])\s+|(?<=[。！？][”’」』）]?)(?![”’」』）])\s*/u)
    : [...new Intl.Segmenter(locale, { granularity: "sentence" }).segment(summary)].map(
        ({ segment }) => segment,
      );
  return sentences
    .flatMap((sentence) => sentence.split(/(?<=[;；])\s*/u))
    .map((one) => one.trim())
    .filter(Boolean)
    .map((one) => {
      // Each note stands on its own line, numbered, so each opens with a capital and closes with a full stop; a
      // clause the summary ended with a semicolon loses it, since a note is not followed by another.
      const said = one.trim().replace(/[;；]$/u, "");
      const note = said.charAt(0).toUpperCase() + said.slice(1);
      return stop.test(note) ? note : note + ends;
    });
}
