/**
 * The history in time page's words in each language a model may be read in: the title, question, answer and the
 * legend's sentence for the key-node dot.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, question: string,
 *   answer: (counts: { nodes: number, from: string, to: string }) => string,
 *   legend: Readonly<{ dot: string }>,
 * }} HistoryWords
 */

/** @type {Readonly<Record<string, Readonly<HistoryWords>>>} */
export const HISTORY = Object.freeze({
  en: Object.freeze({
    title: "History in time",
    question: "Which turns did the work take up to the pinned commit?",
    answer: (c) =>
      `${c.nodes} key ${c.nodes === 1 ? "node" : "nodes"} from ${c.from} to ${c.to}, along the river.`,
    legend: Object.freeze({
      dot: "A dot is a key node: the author's name for a release, its date and the change it brought.",
    }),
  }),
  "zh-CN": Object.freeze({
    title: "时间里的历史",
    question: "到固定提交为止，这项工作走过了哪些关键节点？",
    answer: (c) => `从 ${c.from} 到 ${c.to}，沿河道排开 ${c.nodes} 个关键节点。`,
    legend: Object.freeze({ dot: "圆点是一个关键节点：作者给它的名字、日期和它带来的变化。" }),
  }),
  "zh-TW": Object.freeze({
    title: "時間裡的歷史",
    question: "到固定提交為止，這項工作走過了哪些關鍵節點？",
    answer: (c) => `從 ${c.from} 到 ${c.to}，沿河道排開 ${c.nodes} 個關鍵節點。`,
    legend: Object.freeze({ dot: "圓點是一個關鍵節點：作者給它的名字、日期和它帶來的變化。" }),
  }),
  es: Object.freeze({
    title: "La historia en el tiempo",
    question: "¿Qué giros dio el trabajo hasta el commit fijado?",
    answer: (c) =>
      `${c.nodes} ${c.nodes === 1 ? "nodo clave" : "nodos clave"} de ${c.from} a ${c.to}, a lo largo del río.`,
    legend: Object.freeze({
      dot: "Un punto es un nodo clave: el nombre que da el autor a una versión, su fecha y el cambio que trajo.",
    }),
  }),
  ko: Object.freeze({
    title: "시간 속의 역사",
    question: "고정 커밋까지 이 작업은 어떤 고비를 거쳤나?",
    answer: (c) => `${c.from}부터 ${c.to}까지 강을 따라 놓인 핵심 노드 ${c.nodes}개.`,
    legend: Object.freeze({
      dot: "점은 핵심 노드입니다. 저자가 붙인 이름, 날짜, 그리고 그것이 가져온 변화를 적습니다.",
    }),
  }),
});
keyedByLanguage("the history page's words", HISTORY);
