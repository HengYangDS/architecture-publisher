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
    lead: "The releases reachable from the pin, oldest first; a bar shows the commits since the release before, with the files those commits changed.",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
  }),
  "zh-CN": Object.freeze({
    title: "时间里的历史",
    lead: "固定提交之前打了标签的每个版本，从旧到新；横条表示自上一个版本以来的提交，旁边是它改动的文件。",
    commits: (count) => `${count} 个提交`,
    files: (count) => `${count} 个文件`,
  }),
  "zh-TW": Object.freeze({
    title: "時間裡的歷史",
    lead: "固定提交之前打了標籤的每個版本，從舊到新；橫條表示自上一個版本以來的提交，旁邊是它改動的檔案。",
    commits: (count) => `${count} 個提交`,
    files: (count) => `${count} 個檔案`,
  }),
  es: Object.freeze({
    title: "La historia en el tiempo",
    lead: "Las versiones etiquetadas hasta el commit fijado, de la más antigua a la más nueva; la barra muestra los commits desde la anterior y los archivos cambiados.",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
  }),
  ko: Object.freeze({
    title: "시간 속의 역사",
    lead: "고정된 커밋까지 태그가 붙은 릴리스, 오래된 것부터; 막대는 앞선 릴리스 이후의 커밋, 옆에 바꾼 파일 수입니다.",
    commits: (count) => `커밋 ${count}개`,
    files: (count) => `파일 ${count}개`,
  }),
});
keyedByLanguage("the history page's words", HISTORY);
