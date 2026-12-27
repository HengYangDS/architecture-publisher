/**
 * The history in time page's words in each language a model may be read in: the title, the lead naming the rule,
 * and the count words for commits and files.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, question: string,
 *   answer: (counts: { releases: number, days: number, families: number }) => string,
 *   cumulativeNote: string, scaleName: (kind: string) => string,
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
    question: "How did the releases accumulate up to the pinned commit?",
    answer: (c) =>
      `${c.releases} releases over ${c.days} days, in ${c.families} ${c.families === 1 ? "family" : "families"}; the first is cumulative and the rest count from the release before.`,
    cumulativeNote:
      "The first release counts from the repository's first commit and stands outside the incremental scale.",
    scaleName: (kind) =>
      kind === "sqrt"
        ? "Square-root scale"
        : kind === "log1p"
          ? "Logarithmic scale"
          : "Linear scale",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
  }),
  "zh-CN": Object.freeze({
    title: "时间里的历史",
    lead: "固定提交之前打了标签的每个版本，从旧到新；竖线表示自上一个版本以来的提交，旁边是它改动的文件。",
    question: "固定提交之前，这个仓库的版本是怎样积累起来的？",
    answer: (c) =>
      `${c.days} 天里发布了 ${c.releases} 个版本，分 ${c.families} 个版本族；首版是累计口径，其余自上一个版本起算。`,
    cumulativeNote: "首个版本从仓库第一个提交起算，不计入增量刻度。",
    scaleName: (kind) =>
      kind === "sqrt" ? "平方根刻度" : kind === "log1p" ? "对数刻度" : "线性刻度",
    commits: (count) => `${count} 个提交`,
    files: (count) => `${count} 个文件`,
  }),
  "zh-TW": Object.freeze({
    title: "時間裡的歷史",
    lead: "固定提交之前打了標籤的每個版本，從舊到新；直線表示自上一個版本以來的提交，旁邊是它改動的檔案。",
    question: "固定提交之前，這個倉庫的版本是怎樣累積起來的？",
    answer: (c) =>
      `${c.days} 天裡發布了 ${c.releases} 個版本，分 ${c.families} 個版本族；首版是累計口徑，其餘自上一個版本起算。`,
    cumulativeNote: "首個版本從倉庫第一個提交起算，不計入增量刻度。",
    scaleName: (kind) =>
      kind === "sqrt" ? "平方根刻度" : kind === "log1p" ? "對數刻度" : "線性刻度",
    commits: (count) => `${count} 個提交`,
    files: (count) => `${count} 個檔案`,
  }),
  es: Object.freeze({
    title: "La historia en el tiempo",
    lead: "Las versiones etiquetadas hasta el commit fijado, de la más antigua a la más nueva; la barra muestra los commits desde la anterior y los archivos cambiados.",
    question: "¿Cómo se acumularon las versiones hasta el commit fijado?",
    answer: (c) =>
      `${c.releases} ${c.releases === 1 ? "versión" : "versiones"} en ${c.days} ${c.days === 1 ? "día" : "días"}, en ${c.families} ${c.families === 1 ? "familia" : "familias"}; la primera es acumulada y las restantes cuentan desde la anterior.`,
    cumulativeNote:
      "La primera versión cuenta desde el primer commit del repositorio y queda fuera de la escala incremental.",
    scaleName: (kind) =>
      kind === "sqrt"
        ? "Escala de raíz cuadrada"
        : kind === "log1p"
          ? "Escala logarítmica"
          : "Escala lineal",
    commits: (count) => `${count} ${count === 1 ? "commit" : "commits"}`,
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
  }),
  ko: Object.freeze({
    title: "시간 속의 역사",
    lead: "고정된 커밋까지 태그가 붙은 릴리스, 오래된 것부터; 막대는 앞선 릴리스 이후의 커밋, 옆에 바꾼 파일 수입니다.",
    question: "고정 커밋까지 릴리스는 어떻게 쌓였나?",
    answer: (c) =>
      `${c.days}일 동안 ${c.releases}개 릴리스, ${c.families}개 계열; 첫 릴리스는 누적이고 나머지는 이전 릴리스부터 셉니다.`,
    cumulativeNote: "첫 릴리스는 저장소의 첫 커밋부터 세며 증분 눈금에서 제외됩니다.",
    scaleName: (kind) =>
      kind === "sqrt" ? "제곱근 눈금" : kind === "log1p" ? "로그 눈금" : "선형 눈금",
    commits: (count) => `커밋 ${count}개`,
    files: (count) => `파일 ${count}개`,
  }),
});
keyedByLanguage("the history page's words", HISTORY);
