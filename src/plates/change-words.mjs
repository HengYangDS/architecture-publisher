/**
 * The change between two pins page's words in each language a model may be read in: the title, the lead naming
 * the two pins and the rule, and the count words for a part's files kept, altered, added and removed.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: (earlier: string, later: string) => string,
 *   kept: (count: number) => string, altered: (count: number) => string,
 *   added: (count: number) => string, removed: (count: number) => string,
 * }} ChangeWords
 *   The change page's words: the title, the lead naming the two pins (the release before the pin and the pin) and
 *   the rule (each part's files kept, altered, added and removed, with its bytes at the two pins) and the words
 *   each row's four counts stand in.
 */

/** @type {Readonly<Record<string, Readonly<ChangeWords>>>} */
export const CHANGE = Object.freeze({
  en: Object.freeze({
    title: "Change between two pins",
    lead: (earlier, later) =>
      `What changed between ${earlier} and ${later}: each part's files kept, altered, added and removed, with its bytes at the two pins.`,
    kept: (count) => `${count} kept`,
    altered: (count) => `${count} altered`,
    added: (count) => `${count} added`,
    removed: (count) => `${count} removed`,
  }),
  "zh-CN": Object.freeze({
    title: "两个固定提交之间的变化",
    lead: (earlier, later) =>
      `从 ${earlier} 到 ${later} 的变化：每个部件的文件保留、改动、新增、删除了哪些，以及它在两个固定提交的字节数。`,
    kept: (count) => `保留 ${count}`,
    altered: (count) => `改动 ${count}`,
    added: (count) => `新增 ${count}`,
    removed: (count) => `删除 ${count}`,
  }),
  "zh-TW": Object.freeze({
    title: "兩個固定提交之間的變化",
    lead: (earlier, later) =>
      `從 ${earlier} 到 ${later} 的變化：每個部件的檔案保留、改動、新增、刪除了哪些，以及它在兩個固定提交的位元組數。`,
    kept: (count) => `保留 ${count}`,
    altered: (count) => `改動 ${count}`,
    added: (count) => `新增 ${count}`,
    removed: (count) => `刪除 ${count}`,
  }),
  es: Object.freeze({
    title: "Cambio entre dos commits fijados",
    lead: (earlier, later) =>
      `Qué cambió entre ${earlier} y ${later}: los archivos de cada parte conservados, modificados, añadidos y eliminados, con sus bytes en los dos commits.`,
    kept: (count) => `${count} ${count === 1 ? "conservado" : "conservados"}`,
    altered: (count) => `${count} ${count === 1 ? "modificado" : "modificados"}`,
    added: (count) => `${count} ${count === 1 ? "añadido" : "añadidos"}`,
    removed: (count) => `${count} ${count === 1 ? "eliminado" : "eliminados"}`,
  }),
  ko: Object.freeze({
    title: "두 고정 커밋 사이의 변화",
    lead: (earlier, later) =>
      `${earlier}에서 ${later}까지의 변화: 각 부분이 보존·변경·추가·삭제한 파일과 두 커밋에서의 바이트 수입니다.`,
    kept: (count) => `보존 ${count}`,
    altered: (count) => `변경 ${count}`,
    added: (count) => `추가 ${count}`,
    removed: (count) => `삭제 ${count}`,
  }),
});
keyedByLanguage("the change page's words", CHANGE);
