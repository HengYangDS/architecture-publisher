/**
 * The change page's words in each language a model may be read in: the title, question and answer naming the
 * previous release, and the labels of a card's why, what and parts.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, question: string,
 *   answer: (counts: { changes: number, earlier: string }) => string,
 *   why: string, what: string, parts: string,
 * }} ChangeWords
 */

/** @type {Readonly<Record<string, Readonly<ChangeWords>>>} */
export const CHANGE = Object.freeze({
  en: Object.freeze({
    title: "Change between two pins",
    question: "What changed from the release before to the pinned commit, and why?",
    answer: (c) =>
      `${c.changes} ${c.changes === 1 ? "change" : "changes"} since ${c.earlier}: why each happened and what it changed.`,
    why: "Why",
    what: "What changed",
    parts: "Parts",
  }),
  "zh-CN": Object.freeze({
    title: "两个固定提交之间的变化",
    question: "上一个版本到固定提交之间，变了什么，为什么变？",
    answer: (c) => `自 ${c.earlier} 以来有 ${c.changes} 项变更：每项为什么发生，改变了什么。`,
    why: "为什么",
    what: "变了什么",
    parts: "涉及部件",
  }),
  "zh-TW": Object.freeze({
    title: "兩個固定提交之間的變化",
    question: "上一個版本到固定提交之間，變了什麼，為什麼變？",
    answer: (c) => `自 ${c.earlier} 以來有 ${c.changes} 項變更：每項為什麼發生，改變了什麼。`,
    why: "為什麼",
    what: "變了什麼",
    parts: "涉及部件",
  }),
  es: Object.freeze({
    title: "Cambio entre dos commits fijados",
    question: "¿Qué cambió desde la versión anterior hasta el commit fijado, y por qué?",
    answer: (c) =>
      `${c.changes} ${c.changes === 1 ? "cambio" : "cambios"} desde ${c.earlier}: por qué ocurrió cada uno y qué cambió.`,
    why: "Por qué",
    what: "Qué cambió",
    parts: "Piezas",
  }),
  ko: Object.freeze({
    title: "두 고정 커밋 사이의 변화",
    question: "이전 릴리스에서 고정 커밋까지 무엇이, 왜 바뀌었나?",
    answer: (c) => `${c.earlier} 이후 ${c.changes}건의 변경: 각각 왜 일어났고 무엇이 바뀌었는지.`,
    why: "이유",
    what: "바뀐 것",
    parts: "관련 부품",
  }),
});
keyedByLanguage("the change page's words", CHANGE);
