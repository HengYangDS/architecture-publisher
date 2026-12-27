/**
 * The change between two pins page's words in each language a model may be read in: the title, the lead naming
 * the two pins and the rule, and the count words for a part's files kept, altered, added and removed.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: (earlier: string, later: string) => string, question: string,
 *   answer: (counts: { parts: number, changedParts: number, kept: number, altered: number, added: number,
 *     removed: number }) => string,
 *   unchanged: (count: number, kept: number, names: string) => string,
 *   account: (changed: number, owned: number, unowned: number, groups: string) => string,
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
    question: "What changed from the release before to the pinned commit?",
    answer: (c) =>
      `${c.parts} parts own files; ${c.changedParts} changed: ${c.altered} files altered, ${c.added} added, ${c.removed} removed.`,
    unchanged: (count, kept, names) => `${count} parts unchanged (${kept} files kept): ${names}.`,
    account: (changed, owned, unowned, groups) =>
      `Whole tree: ${changed} files changed = ${owned} owned by parts + ${unowned} unowned${groups ? ` (${groups})` : ""}.`,
    kept: (count) => `${count} kept`,
    altered: (count) => `${count} altered`,
    added: (count) => `${count} added`,
    removed: (count) => `${count} removed`,
  }),
  "zh-CN": Object.freeze({
    title: "两个固定提交之间的变化",
    lead: (earlier, later) =>
      `从 ${earlier} 到 ${later} 的变化：每个部件的文件保留、改动、新增、删除了哪些，以及它在两个固定提交的字节数。`,
    question: "上一个版本到固定提交之间，什么变了？",
    answer: (c) =>
      `${c.parts} 个部件中 ${c.changedParts} 个发生变化：改动 ${c.altered} 个文件、新增 ${c.added} 个、删除 ${c.removed} 个。`,
    unchanged: (count, kept, names) => `${count} 个部件未变（保留 ${kept} 个文件）：${names}。`,
    account: (changed, owned, unowned, groups) =>
      `整棵树改动 ${changed} 个文件 = 部件拥有 ${owned} 个 + 未归属 ${unowned} 个${groups ? `（${groups}）` : ""}。`,
    kept: (count) => `保留 ${count}`,
    altered: (count) => `改动 ${count}`,
    added: (count) => `新增 ${count}`,
    removed: (count) => `删除 ${count}`,
  }),
  "zh-TW": Object.freeze({
    title: "兩個固定提交之間的變化",
    lead: (earlier, later) =>
      `從 ${earlier} 到 ${later} 的變化：每個部件的檔案保留、改動、新增、刪除了哪些，以及它在兩個固定提交的位元組數。`,
    question: "上一個版本到固定提交之間，什麼變了？",
    answer: (c) =>
      `${c.parts} 個部件中 ${c.changedParts} 個發生變化：改動 ${c.altered} 個檔案、新增 ${c.added} 個、刪除 ${c.removed} 個。`,
    unchanged: (count, kept, names) => `${count} 個部件未變（保留 ${kept} 個檔案）：${names}。`,
    account: (changed, owned, unowned, groups) =>
      `整棵樹改動 ${changed} 個檔案 = 部件擁有 ${owned} 個 + 未歸屬 ${unowned} 個${groups ? `（${groups}）` : ""}。`,
    kept: (count) => `保留 ${count}`,
    altered: (count) => `改動 ${count}`,
    added: (count) => `新增 ${count}`,
    removed: (count) => `刪除 ${count}`,
  }),
  es: Object.freeze({
    title: "Cambio entre dos commits fijados",
    lead: (earlier, later) =>
      `Qué cambió entre ${earlier} y ${later}: los archivos de cada parte conservados, modificados, añadidos y eliminados, con sus bytes en los dos commits.`,
    question: "¿Qué cambió entre la versión anterior y el commit fijado?",
    answer: (c) =>
      `De ${c.parts} ${c.parts === 1 ? "parte" : "partes"}, ${c.changedParts} ${c.changedParts === 1 ? "cambió" : "cambiaron"}: ${c.altered} ${c.altered === 1 ? "archivo modificado" : "archivos modificados"}, ${c.added} ${c.added === 1 ? "añadido" : "añadidos"} y ${c.removed} ${c.removed === 1 ? "eliminado" : "eliminados"}.`,
    unchanged: (count, kept, names) =>
      `${count} ${count === 1 ? "parte sin cambios" : "partes sin cambios"} (${kept} ${kept === 1 ? "archivo conservado" : "archivos conservados"}): ${names}.`,
    account: (changed, owned, unowned, groups) =>
      `Árbol completo: ${changed} archivos cambiados = ${owned} de partes + ${unowned} sin dueño${groups ? ` (${groups})` : ""}.`,
    kept: (count) => `${count} ${count === 1 ? "conservado" : "conservados"}`,
    altered: (count) => `${count} ${count === 1 ? "modificado" : "modificados"}`,
    added: (count) => `${count} ${count === 1 ? "añadido" : "añadidos"}`,
    removed: (count) => `${count} ${count === 1 ? "eliminado" : "eliminados"}`,
  }),
  ko: Object.freeze({
    title: "두 고정 커밋 사이의 변화",
    lead: (earlier, later) =>
      `${earlier}에서 ${later}까지의 변화: 각 부분이 보존·변경·추가·삭제한 파일과 두 커밋에서의 바이트 수입니다.`,
    question: "이전 릴리스에서 고정 커밋까지 무엇이 바뀌었나?",
    answer: (c) =>
      `파일을 가진 ${c.parts}개 부분 중 ${c.changedParts}개가 바뀌었습니다: ${c.altered}개 변경, ${c.added}개 추가, ${c.removed}개 삭제.`,
    unchanged: (count, kept, names) =>
      `변하지 않은 ${count}개 부분(${kept}개 파일 보존): ${names}.`,
    account: (changed, owned, unowned, groups) =>
      `전체 트리: ${changed}개 파일 변경 = 부분 소유 ${owned}개 + 미소유 ${unowned}개${groups ? ` (${groups})` : ""}.`,
    kept: (count) => `보존 ${count}`,
    altered: (count) => `변경 ${count}`,
    added: (count) => `추가 ${count}`,
    removed: (count) => `삭제 ${count}`,
  }),
});
keyedByLanguage("the change page's words", CHANGE);
