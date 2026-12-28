/**
 * The opened part page's words in each language a model may be read in: the heading, the title naming the part,
 * the question and answer, the two arrow lines of a relation's box and the legend's sentences for the file dot
 * and the relation box.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   heading: string, title: (label: string) => string, question: string,
 *   answer: (counts: { files: number, relations: number }) => string,
 *   leaves: (label: string) => string, arrives: (label: string) => string,
 *   legend: Readonly<{ dot: string, box: string }>,
 * }} OpenedWords
 */

/** @type {Readonly<Record<string, Readonly<OpenedWords>>>} */
export const OPENED = Object.freeze({
  en: Object.freeze({
    heading: "An important part opened",
    title: (label) => `${label}, opened`,
    question: "Which files make up this part, and which of them does each relation cite?",
    answer: (c) =>
      `${c.files} ${c.files === 1 ? "file makes" : "files make"} up the part; ${c.relations} ${c.relations === 1 ? "relation cites" : "relations cite"} at least one of them.`,
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      dot: "A dot marks a file the part is made of.",
      box: "A box is a relation that cites a file of the part: the part it reaches and its label, → leaving the part or ← arriving at it; a curve joins it to each file it cites.",
    }),
  }),
  "zh-CN": Object.freeze({
    heading: "打开一个重要的部件",
    title: (label) => `${label}，打开`,
    question: "这个部件由哪些文件组成，每条关系引用了其中的哪些文件？",
    answer: (c) => `${c.files} 个文件组成这个部件，${c.relations} 条关系引用了其中至少一个。`,
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      dot: "圆点标出组成这个部件的一个文件。",
      box: "方框是一条引用了该部件文件的关系：它通向的部件和关系名，→ 表示离开该部件，← 表示到达该部件；曲线连到它引用的每个文件。",
    }),
  }),
  "zh-TW": Object.freeze({
    heading: "打開一個重要的部件",
    title: (label) => `${label}，打開`,
    question: "這個部件由哪些檔案組成，每條關係引用了其中的哪些檔案？",
    answer: (c) => `${c.files} 個檔案組成這個部件，${c.relations} 條關係引用了其中至少一個。`,
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      dot: "圓點標出組成這個部件的一個檔案。",
      box: "方框是一條引用了該部件檔案的關係：它通向的部件和關係名，→ 表示離開該部件，← 表示到達該部件；曲線連到它引用的每個檔案。",
    }),
  }),
  es: Object.freeze({
    heading: "Una pieza importante abierta",
    title: (label) => `${label}, abierta`,
    question: "¿Qué archivos componen esta pieza y cuáles de ellos cita cada relación?",
    answer: (c) =>
      `${c.files} ${c.files === 1 ? "archivo compone" : "archivos componen"} la pieza; ${c.relations} ${c.relations === 1 ? "relación cita" : "relaciones citan"} al menos uno de ellos.`,
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      dot: "Un punto marca un archivo del que está hecha la pieza.",
      box: "Una caja es una relación que cita un archivo de la pieza: la pieza a la que llega y su etiqueta, → si sale de la pieza o ← si llega a ella; una curva la une a cada archivo que cita.",
    }),
  }),
  ko: Object.freeze({
    heading: "중요한 부품 펼쳐 보기",
    title: (label) => `${label}, 펼친 모습`,
    question: "이 부품은 어떤 파일로 이루어지고, 각 관계는 그중 어떤 파일을 인용하나?",
    answer: (c) =>
      `파일 ${c.files}개가 이 부품을 이루고, 관계 ${c.relations}개가 그중 하나 이상을 인용합니다.`,
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      dot: "점은 이 부품을 이루는 파일을 표시합니다.",
      box: "상자는 이 부품의 파일을 인용하는 관계입니다. 닿는 부품과 관계 이름을 적고, →는 부품에서 나가고 ←는 들어옵니다. 곡선이 인용한 각 파일에 이어 줍니다.",
    }),
  }),
});
keyedByLanguage("the opened part page's words", OPENED);
