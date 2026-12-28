/**
 * The repository's structure page's words in each language a model may be read in: the title, question and
 * answer, and the legend's sentences for the directory box and the part chip.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, question: string,
 *   answer: (counts: { parts: number, boxes: number, shared: number }) => string,
 *   legend: Readonly<{ box: string, chip: string }>,
 * }} WhereaboutsWords
 */

/** @type {Readonly<Record<string, Readonly<WhereaboutsWords>>>} */
export const WHEREABOUTS = Object.freeze({
  en: Object.freeze({
    title: "Where each part lives in the repository",
    question: "Where does each part live in the repository, and where do parts share a directory?",
    answer: (c) =>
      `${c.parts} ${c.parts === 1 ? "part lives" : "parts live"} in ${c.boxes} ${c.boxes === 1 ? "directory" : "directories"}; ${c.shared} ${c.shared === 1 ? "holds" : "hold"} files of two or more parts.`,
    legend: Object.freeze({
      box: "A box is a directory; it holds the directories and files inside it.",
      chip: "A chip is a part that owns files anywhere under that directory.",
    }),
  }),
  "zh-CN": Object.freeze({
    title: "各部件在仓库的什么位置",
    question: "各部件落在仓库的哪里，哪些目录由多个部件共用？",
    answer: (c) =>
      `${c.parts} 个部件分布在 ${c.boxes} 个目录里，其中 ${c.shared} 个目录容纳两个以上部件的文件。`,
    legend: Object.freeze({
      box: "方框是一个目录，里面放着它下属的目录和文件。",
      chip: "名字片标出在该目录下拥有文件的部件。",
    }),
  }),
  "zh-TW": Object.freeze({
    title: "各部件在儲存庫的什麼位置",
    question: "各部件落在儲存庫的哪裡，哪些目錄由多個部件共用？",
    answer: (c) =>
      `${c.parts} 個部件分布在 ${c.boxes} 個目錄裡，其中 ${c.shared} 個目錄容納兩個以上部件的檔案。`,
    legend: Object.freeze({
      box: "方框是一個目錄，裡面放著它下屬的目錄和檔案。",
      chip: "名字片標出在該目錄下擁有檔案的部件。",
    }),
  }),
  es: Object.freeze({
    title: "Dónde vive cada pieza en el repositorio",
    question: "¿Dónde vive cada pieza en el repositorio y qué directorios comparten varias piezas?",
    answer: (c) =>
      `${c.parts} ${c.parts === 1 ? "pieza vive" : "piezas viven"} en ${c.boxes} ${c.boxes === 1 ? "directorio" : "directorios"}; ${c.shared} ${c.shared === 1 ? "aloja" : "aloja"} archivos de dos o más piezas.`,
    legend: Object.freeze({
      box: "Una caja es un directorio; contiene los directorios y archivos que hay en él.",
      chip: "Una etiqueta es una pieza que posee archivos en algún lugar bajo ese directorio.",
    }),
  }),
  ko: Object.freeze({
    title: "각 부품이 저장소의 어디에 있는지",
    question: "각 부품은 저장소의 어디에 있고, 어떤 디렉터리를 여러 부품이 함께 쓰나?",
    answer: (c) =>
      `${c.parts}개 부품이 ${c.boxes}개 디렉터리에 있습니다. 그중 ${c.shared}개 디렉터리에 둘 이상의 부품 파일이 있습니다.`,
    legend: Object.freeze({
      box: "상자는 디렉터리이며, 그 안에 든 디렉터리와 파일을 담습니다.",
      chip: "이름표는 그 디렉터리 아래 어딘가에 파일을 가진 부품을 표시합니다.",
    }),
  }),
});
keyedByLanguage("the repository's structure page's words", WHEREABOUTS);
