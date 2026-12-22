/**
 * The history in time page's words in each language a model may be read in: the title, the lead naming the rule,
 * and the count words for commits and files.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: string,
 *   commits: (count: number) => string, files: (count: number) => string,
 * }} HistoryWords
 *   The history page's words: the title, the lead naming the rule (every release tagged on the way to the pin,
 *   oldest first, a bar for the commits since the release before on one scale for the page, the first release
 *   counting from the repository's first commit) and the words each row's commits and files stand in.
 */

/** @type {Readonly<Record<string, Readonly<HistoryWords>>>} */
export const HISTORY = Object.freeze({
  en: Object.freeze({
    title: "History in time",
    lead: "Every release tagged on the way to the pin, oldest first: a bar shows the commits its release brings since the one before, on one scale for the page, and beside it the commits and the files they changed; the first release counts from the repository's first commit.",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
  }),
  "zh-CN": Object.freeze({
    title: "时间里的历史",
    lead: "固定提交之前打了标签的每个版本，从旧到新：横条表示这个版本自上一个版本以来带来的提交，全页同一比例，旁边是提交数和它改动的文件数；第一个版本从仓库的第一个提交算起。",
    commits: (count) => `${count} 个提交`,
    files: (count) => `${count} 个文件`,
  }),
  "zh-TW": Object.freeze({
    title: "時間裡的歷史",
    lead: "固定提交之前打了標籤的每個版本，從舊到新：橫條表示這個版本自上一個版本以來帶來的提交，全頁同一比例，旁邊是提交數和它改動的檔案數；第一個版本從倉庫的第一個提交算起。",
    commits: (count) => `${count} 個提交`,
    files: (count) => `${count} 個檔案`,
  }),
  es: Object.freeze({
    title: "La historia en el tiempo",
    lead: "Cada versión etiquetada en el camino hasta el commit fijado, de la más antigua a la más nueva: una barra muestra los commits que trae su versión desde la anterior, en una sola escala para la página, y a su lado los commits y los archivos que cambiaron; la primera versión cuenta desde el primer commit del repositorio.",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
  }),
  ko: Object.freeze({
    title: "시간 속의 역사",
    lead: "고정된 커밋에 이르는 길에 태그가 붙은 모든 릴리스, 오래된 것부터: 막대는 그 릴리스가 앞선 릴리스 이후 가져온 커밋을 페이지 전체가 같은 눈금으로 보여 주고, 그 옆에 커밋 수와 바꾼 파일 수가 있습니다. 첫 릴리스는 저장소의 첫 커밋부터 셉니다.",
    commits: (count) => `커밋 ${count}개`,
    files: (count) => `파일 ${count}개`,
  }),
});
keyedByLanguage("the history page's words", HISTORY);
