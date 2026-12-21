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
    lead: "The files each part owns, by the directory that holds them directly, at the pin. A part that owns no file is not listed.",
    directory: "Directory",
    files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
    directories: (count) => `${count} ${count === 1 ? "directory" : "directories"}`,
    parts: (count) => `${count} ${count === 1 ? "part" : "parts"}`,
    legend: Object.freeze({
      bar: "One bar is the files a part places directly in a directory; its length is bytes on one scale for the page, and the number beside it is KB (1,024 bytes).",
      dark: "A dark bar is the part's largest directory.",
      line: "A line joins the directories a part stands in.",
      shared:
        "The count at a row's right says how many parts place files directly in that directory.",
    }),
  }),
  "zh-CN": Object.freeze({
    title: "各部件在仓库的什么位置",
    lead: "在钉住的提交上，各部件拥有的文件，按直接存放它们的目录列出；不拥有文件的部件不列。",
    directory: "目录",
    files: (count) => `${count} 个文件`,
    directories: (count) => `${count} 个目录`,
    parts: (count) => `${count} 个部件`,
    legend: Object.freeze({
      bar: "一格是一条横条，是该部件直接放在一个目录里的文件；长度是字节数，全页同一比例，旁边的数字是 KB（1,024 字节）。",
      dark: "深色横条是该部件字节最多的目录。",
      line: "竖线连起一个部件所在的各个目录。",
      shared: "一行右端的数字，是有多少个部件直接在这个目录里放了文件。",
    }),
  }),
  "zh-TW": Object.freeze({
    title: "各部件在倉庫的什麼位置",
    lead: "在釘住的提交上，各部件擁有的檔案，按直接存放它們的目錄列出；不擁有檔案的部件不列。",
    directory: "目錄",
    files: (count) => `${count} 個檔案`,
    directories: (count) => `${count} 個目錄`,
    parts: (count) => `${count} 個部件`,
    legend: Object.freeze({
      bar: "一格是一條橫條，是該部件直接放在一個目錄裡的檔案；長度是位元組數，全頁同一比例，旁邊的數字是 KB（1,024 位元組）。",
      dark: "深色橫條是該部件位元組最多的目錄。",
      line: "直線連起一個部件所在的各個目錄。",
      shared: "一行右端的數字，是有多少個部件直接在這個目錄裡放了檔案。",
    }),
  }),
  es: Object.freeze({
    title: "Dónde vive cada pieza en el repositorio",
    lead: "Los archivos que posee cada pieza, por el directorio que los contiene directamente, en el pin. Una pieza que no posee archivos no se lista.",
    directory: "Directorio",
    files: (count) => `${count} ${count === 1 ? "archivo" : "archivos"}`,
    directories: (count) => `${count} ${count === 1 ? "directorio" : "directorios"}`,
    parts: (count) => `${count} ${count === 1 ? "pieza" : "piezas"}`,
    legend: Object.freeze({
      bar: "Una barra son los archivos que una pieza coloca directamente en un directorio; su longitud es en bytes en una sola escala para la página, y el número a su lado es en KB (1,024 bytes).",
      dark: "Una barra oscura es el directorio más grande de la pieza.",
      line: "Una línea une los directorios en los que está una pieza.",
      shared:
        "El número al final de una fila dice cuántas piezas colocan archivos directamente en ese directorio.",
    }),
  }),
  ko: Object.freeze({
    title: "각 부품이 저장소의 어디에 있는지",
    lead: "핀에 고정된 시점에서 각 부품이 가진 파일을, 그 파일을 직접 담고 있는 디렉터리별로 보여 줍니다. 파일을 가진 것이 없는 부품은 나오지 않습니다.",
    directory: "디렉터리",
    files: (count) => `파일 ${count}개`,
    directories: (count) => `디렉터리 ${count}개`,
    parts: (count) => `부품 ${count}개`,
    legend: Object.freeze({
      bar: "막대 하나는 한 부품이 한 디렉터리에 직접 둔 파일이며, 길이는 페이지 전체가 같은 비율의 바이트 수이고 옆의 숫자는 KB(1,024바이트)입니다.",
      dark: "짙은 막대는 그 부품의 가장 큰 디렉터리입니다.",
      line: "선은 한 부품이 파일을 둔 디렉터리들을 잇습니다.",
      shared: "행 오른쪽의 숫자는 그 디렉터리에 파일을 직접 둔 부품의 수입니다.",
    }),
  }),
});
keyedByLanguage("the repository's structure page's words", WHEREABOUTS);
