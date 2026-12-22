/**
 * The repository's structure page's words in each language a model may be read in: the title and the lead, the
 * directory heading, the count words, and the four sentences of the legend under the rows.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, directory: string,
 *   files: (count: number) => string, directories: (count: number) => string, parts: (count: number) => string,
 *   legend: Readonly<{ bar: string, dark: string, line: string, shared: string }>,
 * }} WhereaboutsWords
 *   The repository's structure page's words: the title and lead, the directory heading, the count words for files,
 *   directories and parts, and the legend's four sentences: the bar and its number, the dark bar, the line, and the
 *   count of parts at a row's right.
 */

/** @type {Readonly<Record<string, Readonly<WhereaboutsWords>>>} */
export const WHEREABOUTS = Object.freeze({
  en: Object.freeze({
    title: "Where each part lives in the repository",
    lead: "The files each part owns, by the directory that holds them directly, at the pinned commit. A part that owns no file is not listed.",
    directory: "Directory",
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
    directories: (count) => `${count} ${count === 1 ? "directory" : "directories"}`,
    parts: (count) => `${count} ${count === 1 ? "part" : "parts"}`,
    legend: Object.freeze({
      bar: "A bar shows the bytes of the files a part places directly in a directory; its length is proportional to the bytes on one scale for the page, and the number beside it is in KB (1000 bytes).",
      dark: "The dark bar marks the part's largest directory.",
      line: "A line joins, in each part's column, its topmost and bottommost directory.",
      shared:
        "The count at a row's right says how many parts place files directly in that directory.",
    }),
  }),
  "zh-CN": Object.freeze({
    title: "各部件在仓库的什么位置",
    lead: "在固定提交时，各部件拥有的文件，按直接存放它们的目录列出；不拥有文件的部件不列。",
    directory: "所在目录",
    files: (count) => `${count} 个文件`,
    directories: (count) => `${count} 个目录`,
    parts: (count) => `${count} 个部件`,
    legend: Object.freeze({
      bar: "横条表示该部件直接放在一个目录里的文件所占的字节；长度与字节数成正比，全页同一比例，旁边的数字以 KB 计（1000 字节）。",
      dark: "深色横条标出该部件字节最多的目录。",
      line: "竖线连起该部件最上和最下的目录。",
      shared: "每行右端的数字，表示有多少个部件直接在这个目录里放了文件。",
    }),
  }),
  "zh-TW": Object.freeze({
    title: "各部件在儲存庫的什麼位置",
    lead: "在固定提交時，各部件擁有的檔案，按直接存放它們的目錄列出；不擁有檔案的部件不列。",
    directory: "所在目錄",
    files: (count) => `${count} 個檔案`,
    directories: (count) => `${count} 個目錄`,
    parts: (count) => `${count} 個部件`,
    legend: Object.freeze({
      bar: "橫條表示該部件直接放在一個目錄裡的檔案所佔的位元組；長度與位元組數成正比，全頁同一比例，旁邊的數字以 KB 計（1000 位元組）。",
      dark: "深色橫條標出該部件位元組最多的目錄。",
      line: "豎線連起該部件最上和最下的目錄。",
      shared: "每行右端的數字，表示有多少個部件直接在這個目錄裡放了檔案。",
    }),
  }),
  es: Object.freeze({
    title: "Dónde vive cada pieza en el repositorio",
    lead: "Los archivos que posee cada pieza, por el directorio que los contiene directamente, en el commit fijado. Una pieza que no posee archivos no aparece.",
    directory: "Directorio",
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
    directories: (count) => `${count} ${count === 1 ? "directorio" : "directorios"}`,
    parts: (count) => `${count} ${count === 1 ? "pieza" : "piezas"}`,
    legend: Object.freeze({
      bar: "Una barra muestra los bytes de los archivos que una pieza coloca directamente en un directorio; su longitud es proporcional a los bytes, en una sola escala para la página, y el número a su lado está en KB (1000 bytes).",
      dark: "La barra oscura marca el directorio más grande de la pieza.",
      line: "Una línea une, en la columna de cada pieza, su directorio de arriba y el de abajo.",
      shared:
        "El número al final de una fila dice cuántas piezas colocan archivos directamente en ese directorio.",
    }),
  }),
  ko: Object.freeze({
    title: "각 부품이 저장소의 어디에 있는지",
    lead: "고정된 커밋에서 각 부품이 가진 파일을, 그 파일을 직접 담고 있는 디렉터리별로 보여 줍니다. 파일이 없는 부품은 나오지 않습니다.",
    directory: "디렉터리",
    files: (count) => `파일 ${count}개`,
    directories: (count) => `디렉터리 ${count}개`,
    parts: (count) => `부품 ${count}개`,
    legend: Object.freeze({
      bar: "막대는 한 부품이 한 디렉터리에 직접 둔 파일의 바이트를 나타냅니다. 막대의 길이는 페이지 전체가 같은 눈금으로 바이트 수에 비례하며, 옆의 숫자는 KB(1000바이트)입니다.",
      dark: "짙은 막대는 그 부품의 가장 큰 디렉터리를 표시합니다.",
      line: "선은 각 부품의 열에서 가장 위와 가장 아래 디렉터리를 잇습니다.",
      shared: "행 오른쪽의 숫자는 그 디렉터리에 파일을 직접 둔 부품의 수입니다.",
    }),
  }),
});
keyedByLanguage("the repository's structure page's words", WHEREABOUTS);
