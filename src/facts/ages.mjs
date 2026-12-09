/**
 * Age bands: every edition sorts the files its parts own into newest, newer, older and oldest by the same three
 * spans counted back from its pin, so the dyes of one edition read like those of any other and two plates can be
 * compared. The spans are the definition of the property `file-age-band`.
 */

const DAY = 24 * 60 * 60;

/** Within a week of the pin, within a month, within three months, and earlier. */
export const BANDS = Object.freeze({ spans: Object.freeze([7 * DAY, 30 * DAY, 90 * DAY]) });

/**
 * The band of one age: 0 at or under the first span, 1 at or under the second, 2 at or under the third, else 3. An
 * age below zero, a file whose committer's clock ran ahead of the pin's, counts as new.
 * @param {number} age seconds from the file's last change to the pin
 * @param {{ spans: readonly number[] }} [bands]
 * @returns {0 | 1 | 2 | 3}
 */
export function bandOf(age, { spans: [week, month, quarter] } = BANDS) {
  return age <= week ? 0 : age <= month ? 1 : age <= quarter ? 2 : 3;
}
