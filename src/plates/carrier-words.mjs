/**
 * The repository section's words in each language a model may be read in: the section's label in a page head, the
 * label a continuation carries, the number a contents row sets beside its question, the word naming the section in
 * the reading note, and the count of the section's questions on a page of contents.
 */

import { DEFAULT_LOCALE, keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   group: string,
 *   section: (n: number) => string,
 *   continued: (n: number) => string,
 *   row: (n: number) => string,
 *   questions: (count: number) => string,
 * }} CarrierWords
 *   The repository section's words: `section` is the label in a page's head (`Repository 1/4`), `continued` the
 *   label of a further page of the same page, `row` the number a contents row sets before its title, `group` the
 *   word the reading note names the section by, and `questions` the count of its questions.
 */

/** @type {Readonly<Record<string, Readonly<CarrierWords>>>} */
export const CARRIER = Object.freeze({
  en: Object.freeze({
    group: "repository section",
    section: (n) => `Repository ${n}/4`,
    continued: (n) => `Repository ${n}/4 cont.`,
    row: (n) => `Repository ${n}`,
    questions: (count) =>
      `${count} ${count === 1 ? "repository question" : "repository questions"}`,
  }),
  "zh-CN": Object.freeze({
    group: "仓库",
    section: (n) => `仓库 ${n}/4`,
    continued: (n) => `仓库 ${n}/4 续`,
    row: (n) => `仓库 ${n}`,
    questions: (count) => `${count} 个仓库问题`,
  }),
  "zh-TW": Object.freeze({
    group: "倉庫",
    section: (n) => `倉庫 ${n}/4`,
    continued: (n) => `倉庫 ${n}/4 續`,
    row: (n) => `倉庫 ${n}`,
    questions: (count) => `${count} 個倉庫問題`,
  }),
  es: Object.freeze({
    group: "sección del repositorio",
    section: (n) => `Repositorio ${n}/4`,
    continued: (n) => `Repositorio ${n}/4 (cont.)`,
    row: (n) => `Repositorio ${n}`,
    questions: (count) =>
      `${count} ${count === 1 ? "pregunta del repositorio" : "preguntas del repositorio"}`,
  }),
  ko: Object.freeze({
    group: "저장소 절",
    section: (n) => `저장소 ${n}/4`,
    continued: (n) => `저장소 ${n}/4 계속`,
    row: (n) => `저장소 ${n}`,
    questions: (count) => `저장소 질문 ${count}개`,
  }),
});
keyedByLanguage("the repository section's words", CARRIER);

/**
 * The repository section's words in a model's language; an unknown or absent language reads as English.
 * @param {string | null | undefined} locale
 * @returns {Readonly<CarrierWords>}
 */
export const carrierWordsOf = (locale) =>
  CARRIER[locale ?? DEFAULT_LOCALE] ?? CARRIER[DEFAULT_LOCALE];
