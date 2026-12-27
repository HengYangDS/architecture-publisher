/**
 * An important part opened: the words of the page in each language a model may be read in: the title, the lead,
 * the count words for files and relations, the file and age headings, the two arrow lines of a relation's column
 * and the five sentences of the legend under the rows.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   heading: string, title: (label: string) => string, lead: string, question: string,
 *   answer: (counts: { files: number, kb: string, relations: number }) => string,
 *   files: (count: number) => string, relations: (count: number) => string,
 *   file: string, changed: string,
 *   leaves: (label: string) => string, arrives: (label: string) => string,
 *   legend: Readonly<{ bar: string, band: string, dot: string, leaves: string, arrives: string }>,
 * }} OpenedWords
 *   The opened part page's words: the title naming the part and that it is opened, the lead naming the rule, the
 *   count words, the headings of the file and age columns, the lines that head a relation's column with its arrow
 *   and the legend's five sentences: the bar and its number, the age band, the dot, and the two arrows.
 */

/** @type {Readonly<Record<string, Readonly<OpenedWords>>>} */
export const OPENED = Object.freeze({
  en: Object.freeze({
    heading: "An important part opened",
    title: (label) => `${label}, opened`,
    lead: "The part the most relations touch that fits on one page, its files at the pinned commit and the file that carries each relation.",
    question: "Which files make up this part, and which of them does each relation cite?",
    answer: (c) =>
      `${c.files} ${c.files === 1 ? "file" : "files"}, ${c.kb} KB, ${c.relations} ${c.relations === 1 ? "relation" : "relations"} citing a file of the part.`,
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
    relations: (count) => `${count} ${count === 1 ? "relation" : "relations"}`,
    file: "File",
    changed: "Last changed",
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      bar: "A bar shows the bytes of a file; its length is proportional to the bytes on one scale for the page, and the number beside it is in KB (1000 bytes).",
      band: "The age band gives the days from the file's last change to the pinned commit.",
      dot: "A dot in a relation's column marks a file of the part that the relation cites; only relations that cite at least one of its files stand as columns.",
      leaves: "→ marks a relation leaving the part.",
      arrives: "← marks a relation arriving at the part.",
    }),
  }),
  "zh-CN": Object.freeze({
    heading: "打开一个重要的部件",
    title: (label) => `${label}，打开`,
    lead: "关系经过最多、能排在一页里的那个部件：在固定提交时它的文件，以及承载每条关系的那个文件。",
    question: "这个部件由哪些文件组成，每条关系引用了其中的哪些文件？",
    answer: (c) => `${c.files} 个文件，${c.kb} KB，${c.relations} 条关系引用了其中的文件。`,
    files: (count) => `${count} 个文件`,
    relations: (count) => `${count} 条关系`,
    file: "文件",
    changed: "最后改动",
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      bar: "横条表示一个文件所占的字节；长度与字节数成正比，全页同一比例，旁边的数字以 KB 计（1000 字节）。",
      band: "新旧档表示文件最后一次改动到固定提交之间的天数。",
      dot: "关系列里的圆点标出该关系引用的、属于这个部件的文件；只引用其中至少一个文件的关系才排成列。",
      leaves: "→ 表示离开该部件的关系。",
      arrives: "← 表示到达该部件的关系。",
    }),
  }),
  "zh-TW": Object.freeze({
    heading: "打開一個重要的部件",
    title: (label) => `${label}，打開`,
    lead: "關係經過最多、能排在一頁裡的那個部件：在固定提交時它的檔案，以及承載每條關係的那個檔案。",
    question: "這個部件由哪些檔案組成，每條關係引用了其中的哪些檔案？",
    answer: (c) => `${c.files} 個檔案，${c.kb} KB，${c.relations} 條關係引用了其中的檔案。`,
    files: (count) => `${count} 個檔案`,
    relations: (count) => `${count} 條關係`,
    file: "檔案",
    changed: "最後改動",
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      bar: "橫條表示一個檔案所佔的位元組；長度與位元組數成正比，全頁同一比例，旁邊的數字以 KB 計（1000 位元組）。",
      band: "新舊檔表示檔案最後一次改動到固定提交之間的天數。",
      dot: "關係欄裡的圓點標出該關係引用的、屬於這個部件的檔案；只引用其中至少一個檔案的關係才排成一欄。",
      leaves: "→ 表示離開該部件的關係。",
      arrives: "← 表示到達該部件的關係。",
    }),
  }),
  es: Object.freeze({
    heading: "Una pieza importante abierta",
    title: (label) => `${label}, abierta`,
    lead: "La pieza que más relaciones tocan y que cabe en una página, con sus archivos en el commit fijado y el archivo que lleva cada relación.",
    question: "¿Qué archivos componen esta pieza y cuáles de ellos cita cada relación?",
    answer: (c) =>
      `${c.files} ${c.files === 1 ? "archivo" : "archivos"}, ${c.kb} KB, ${c.relations} ${c.relations === 1 ? "relación" : "relaciones"} que cita${c.relations === 1 ? "" : "n"} un archivo de la pieza.`,
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
    relations: (count) => `${count} ${count === 1 ? "relación" : "relaciones"}`,
    file: "Archivo",
    changed: "Último cambio",
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      bar: "Una barra muestra los bytes de un archivo; su longitud es proporcional a los bytes, en una sola escala para la página, y el número a su lado está en KB (1000 bytes).",
      band: "La franja de antigüedad indica los días desde el último cambio del archivo hasta el commit fijado.",
      dot: "Un punto en la columna de una relación marca un archivo de la pieza que esa relación cita; solo las relaciones que citan al menos uno de sus archivos tienen columna.",
      leaves: "→ marca una relación que sale de la pieza.",
      arrives: "← marca una relación que llega a la pieza.",
    }),
  }),
  ko: Object.freeze({
    heading: "중요한 부품 펼쳐 보기",
    title: (label) => `${label}, 펼친 모습`,
    lead: "한 쪽에 담기는 부품 가운데 관계가 가장 많이 닿는 부품을, 고정된 커밋의 파일과 각 관계를 담은 파일과 함께 펼쳐 보여 줍니다.",
    question: "이 부품은 어떤 파일로 이루어지고, 각 관계는 그중 어떤 파일을 인용하나?",
    answer: (c) =>
      `파일 ${c.files}개, ${c.kb} KB, 이 부품의 파일을 인용하는 관계 ${c.relations}개.`,
    files: (count) => `파일 ${count}개`,
    relations: (count) => `관계 ${count}개`,
    file: "파일",
    changed: "마지막 변경",
    leaves: (label) => `→ ${label}`,
    arrives: (label) => `← ${label}`,
    legend: Object.freeze({
      bar: "막대는 한 파일의 바이트를 나타냅니다. 막대의 길이는 페이지 전체가 같은 눈금으로 바이트 수에 비례하며, 옆의 숫자는 KB(1000바이트)입니다.",
      band: "변경 시기 표시는 파일의 마지막 변경부터 고정된 커밋까지의 일수를 나타냅니다.",
      dot: "관계 열의 점은 그 관계가 인용하는, 이 부품의 파일을 표시합니다. 이 부품의 파일을 하나 이상 인용하는 관계만 열을 차지합니다.",
      leaves: "→ 는 이 부품에서 나가는 관계를 나타냅니다.",
      arrives: "← 는 이 부품으로 들어오는 관계를 나타냅니다.",
    }),
  }),
});
keyedByLanguage("the opened part page's words", OPENED);
