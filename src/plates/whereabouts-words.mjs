/**
 * The repository's structure page's words in each language a model may be read in: the title, lead, question and
 * answer, the two registers' headings, the count words, and the legend's sentences.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, question: string,
 *   answer: (counts: { parts: number, places: number, shared: number }) => string,
 *   sharedHeading: string, partsHeading: string, directory: string,
 *   files: (count: number) => string, directories: (count: number) => string, parts: (count: number) => string,
 *   legend: Readonly<{ bar: string, dark: string, line: string, shared: string }>,
 * }} WhereaboutsWords
 */

/** @type {Readonly<Record<string, Readonly<WhereaboutsWords>>>} */
export const WHEREABOUTS = Object.freeze({
  en: Object.freeze({
    title: "Where each part lives in the repository",
    lead: "The files each part owns, by the directory that holds them directly, at the pinned commit. A part that owns no file is not listed.",
    question: "Where does each part live in the repository, and where do parts share a directory?",
    answer: (c) =>
      `${c.parts} parts in ${c.places} places; ${c.shared} ${c.shared === 1 ? "directory is" : "directories are"} shared by two or more parts.`,
    sharedHeading: "Shared directories",
    partsHeading: "Parts",
    directory: "Directory",
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
    directories: (count) => `${count} ${count === 1 ? "directory" : "directories"}`,
    parts: (count) => `${count} ${count === 1 ? "part" : "parts"}`,
    legend: Object.freeze({
      bar: "A stacked bar shows the bytes a part places directly in each directory on one zero-based linear scale for the page; numbers are in KB (1000 bytes).",
      dark: "The darkest segment marks the part's largest directory.",
      line: "A line joins the topmost and bottommost directory of a part.",
      shared:
        "A shared directory holds files of two or more parts; its row names each part's bytes there.",
    }),
  }),
  "zh-CN": Object.freeze({
    title: "各部件在仓库的什么位置",
    lead: "在固定提交时，各部件拥有的文件，按直接存放它们的目录列出；不拥有文件的部件不列。",
    question: "各部件落在仓库的哪里，哪些目录由多个部件共用？",
    answer: (c) => `${c.parts} 个部件，${c.places} 处存放，${c.shared} 个目录由两个以上部件共用。`,
    sharedHeading: "共用目录",
    partsHeading: "各部件",
    directory: "所在目录",
    files: (count) => `${count} 个文件`,
    directories: (count) => `${count} 个目录`,
    parts: (count) => `${count} 个部件`,
    legend: Object.freeze({
      bar: "堆叠横条表示该部件直接放在各目录里的文件所占的字节，全页同一从零起的线性比例；数字以 KB 计（1000 字节）。",
      dark: "最深的一段标出该部件字节最多的目录。",
      line: "竖线连起该部件最上和最下的目录。",
      shared: "共用目录由两个以上部件放了文件；该行列明每个部件在其中的字节。",
    }),
  }),
  "zh-TW": Object.freeze({
    title: "各部件在儲存庫的什麼位置",
    lead: "在固定提交時，各部件擁有的檔案，按直接存放它們的目錄列出；不擁有檔案的部件不列。",
    question: "各部件落在儲存庫的哪裡，哪些目錄由多個部件共用？",
    answer: (c) => `${c.parts} 個部件，${c.places} 處存放，${c.shared} 個目錄由兩個以上部件共用。`,
    sharedHeading: "共用目錄",
    partsHeading: "各部件",
    directory: "所在目錄",
    files: (count) => `${count} 個檔案`,
    directories: (count) => `${count} 個目錄`,
    parts: (count) => `${count} 個部件`,
    legend: Object.freeze({
      bar: "堆疊橫條表示該部件直接放在各目錄裡的檔案所佔的位元組，全頁同一從零起的線性比例；數字以 KB 計（1000 位元組）。",
      dark: "最深的一段標出該部件位元組最多的目錄。",
      line: "豎線連起該部件最上和最下的目錄。",
      shared: "共用目錄由兩個以上部件放了檔案；該行列明每個部件在其中的位元組。",
    }),
  }),
  es: Object.freeze({
    title: "Dónde vive cada pieza en el repositorio",
    lead: "Los archivos que posee cada pieza, por el directorio que los contiene directamente, en el commit fijado. Una pieza que no posee archivos no aparece.",
    question: "¿Dónde vive cada pieza en el repositorio y qué directorios comparten varias piezas?",
    answer: (c) =>
      `${c.parts} ${c.parts === 1 ? "pieza" : "piezas"} en ${c.places} ${c.places === 1 ? "lugar" : "lugares"}; ${c.shared} ${c.shared === 1 ? "directorio es compartido" : "directorios son compartidos"} por dos o más piezas.`,
    sharedHeading: "Directorios compartidos",
    partsHeading: "Piezas",
    directory: "Directorio",
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
    directories: (count) => `${count} ${count === 1 ? "directorio" : "directorios"}`,
    parts: (count) => `${count} ${count === 1 ? "pieza" : "piezas"}`,
    legend: Object.freeze({
      bar: "Una barra apilada muestra los bytes que una pieza coloca directamente en cada directorio, en una sola escala lineal desde cero para la página; los números están en KB (1000 bytes).",
      dark: "El segmento más oscuro marca el directorio más grande de la pieza.",
      line: "Una línea une el directorio más alto y el más bajo de una pieza.",
      shared:
        "Un directorio compartido contiene archivos de dos o más piezas; su fila nombra los bytes de cada pieza allí.",
    }),
  }),
  ko: Object.freeze({
    title: "각 부품이 저장소의 어디에 있는지",
    lead: "고정된 커밋에서 각 부품이 가진 파일을, 그 파일을 직접 담고 있는 디렉터리별로 보여 줍니다. 파일이 없는 부품은 나오지 않습니다.",
    question: "각 부품은 저장소의 어디에 있고, 어떤 디렉터리를 여러 부품이 함께 쓰나?",
    answer: (c) =>
      `${c.parts}개 부품이 ${c.places}곳에 있습니다. ${c.shared}개 디렉터리를 둘 이상의 부품이 함께 씁니다.`,
    sharedHeading: "공유 디렉터리",
    partsHeading: "부품",
    directory: "디렉터리",
    files: (count) => `파일 ${count}개`,
    directories: (count) => `디렉터리 ${count}개`,
    parts: (count) => `부품 ${count}개`,
    legend: Object.freeze({
      bar: "누적 막대는 한 부품이 각 디렉터리에 직접 둔 파일의 바이트를 페이지 전체가 같은 0에서 시작하는 선형 눈금으로 나타냅니다. 숫자는 KB(1000바이트)입니다.",
      dark: "가장 짙은 조각은 그 부품의 가장 큰 디렉터리를 표시합니다.",
      line: "선은 부품의 가장 위와 가장 아래 디렉터리를 잇습니다.",
      shared:
        "공유 디렉터리는 둘 이상의 부품이 파일을 둔 곳이며, 그 행은 각 부품의 바이트를 적습니다.",
    }),
  }),
});
keyedByLanguage("the repository's structure page's words", WHEREABOUTS);
