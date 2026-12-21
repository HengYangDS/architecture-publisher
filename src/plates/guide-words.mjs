/**
 * The reading page's words in each language a model may be read in, as the plates' words are: the title and lead,
 * the specimen's alternative text, the names of its regions, one sentence for each region and mark the edition
 * draws, the headings of the groups and the kinds, and the count of parts of a kind.
 */

import { keyedByLanguage } from "../locale.mjs";

/**
 * @typedef {{
 *   title: string, lead: string, specimen: (part: string) => string,
 *   labels: Readonly<Record<"bar" | "name" | "strip" | "kind" | "count" | "details", string>>,
 *   partHeading: string, name: (linked: boolean) => string,
 *   part: Readonly<{ kind: string, count: string, details: string, bar: string }>,
 *   stripHeading: string, scale: (size: string) => string,
 *   band: (from: number | null, to: number | null, date: string | null) => string,
 *   linesHeading: string,
 *   lines: Readonly<{ relation: string, count: string, hub: string, implied: string, joint: string,
 *     crossing: string, boundary: string, planned: string, retired: string }>,
 *   outside: (context: boolean) => string,
 *   kindsHeading: string, parts: (count: number) => string,
 * }} GuideWords
 *   The reading page's words: the title and lead, the specimen's alternative text, the names of the specimen's
 *   regions, one sentence for each region and each mark the edition draws, the headings of the groups and of the
 *   kinds, and the count of parts of a kind.
 */

/** @type {Readonly<Record<string, Readonly<GuideWords>>>} */
export const GUIDE = Object.freeze({
  en: Object.freeze({
    title: "How to read the figures",
    lead: "Every plate uses the same set of marks. This page names them once, on a part of this work.",
    specimen: (part) => `The part ${part}, enlarged, with each of its regions named beside it.`,
    labels: Object.freeze({
      bar: "Bar",
      name: "Name",
      strip: "Strip",
      kind: "Kind",
      count: "Count",
      details: "Details",
    }),
    partHeading: "A part",
    name: (linked) =>
      linked
        ? "The part's name. In the PDF, select it to open the part's entry in the index."
        : "The part's name.",
    part: Object.freeze({
      kind: "The icon and the word after it say which kind of part this is.",
      count:
        "The files the part owns and their size together, rounded to whole KB of 1000 bytes; a part that owns no file has no strip and no count.",
      details: "Points its author wrote; before the colon, what a point is about.",
      bar: "The colour of its kind's icon: one colour for security, one for what lies outside the repository, one for all the rest.",
    }),
    stripHeading: "Its strip",
    scale: (size) =>
      `A strip this long is ${size} of files, on one scale across the plates; the smallest part still shows a sliver.`,
    band: (from, to, date) => {
      const when = date ? `the commit of ${date}` : "the commit the foot names";
      return from === null
        ? `Files last changed within ${to} days before ${when}.`
        : to === null
          ? `Files last changed over ${from} days before ${when}.`
          : `Files last changed over ${from} and within ${to} days before ${when}.`;
    },
    linesHeading: "Lines and grounds",
    lines: Object.freeze({
      relation: "A relation, from one part to another; the words on the line say what it is.",
      count: "The number beside a line: the files its author cites for the relation.",
      hub: "Heavy lines lead to the plate's hub: the part that three relations or more point to, and more than point to any other.",
      implied: "A short dash: another relation also leads there.",
      joint: "A dot where a line ends on another of the same relations.",
      crossing: "A gap where two lines cross without joining.",
      boundary: "The dashed frame is the repository described; its name stands on the frame.",
      planned: "Dashed: planned, not yet built.",
      retired: "Dotted: retired.",
    }),
    outside: (context) =>
      context
        ? "A part on a grey ground lies outside it, or is a neighbour shown for context."
        : "A part on a grey ground lies outside it.",
    kindsHeading: "Kinds in the plates",
    parts: (count) => String(count),
  }),
  "zh-CN": Object.freeze({
    title: "怎么读图",
    lead: "每幅图版都用同一套记号，下面用本书的一个部件讲一遍。",
    specimen: (part) => `放大的部件「${part}」，各个区域旁写着它的名称。`,
    labels: Object.freeze({
      bar: "色条",
      name: "名称",
      strip: "条带",
      kind: "种类",
      count: "数量",
      details: "说明",
    }),
    partHeading: "部件",
    name: (linked) =>
      linked ? "部件的名字。在 PDF 里点它，打开它在索引中的条目。" : "部件的名字。",
    part: Object.freeze({
      kind: "图标和它后面的词，说这是哪一种部件。",
      count:
        "它拥有的文件数和这些文件的总大小，取整到 KB（1 KB 是 1000 字节）；不拥有文件的部件没有条带和数量。",
      details: "作者写下的要点；冒号前是哪一方面。",
      bar: "和种类的图标同色：security 类一色，仓库之外的一色，其余同为一色。",
    }),
    stripHeading: "条带",
    scale: (size) => `这么长是 ${size} 的文件，全书一个比例；再小的部件也留一小段。`,
    band: (from, to, date) => {
      const when = date ? `提交 ${date} ` : "页脚所指的提交";
      return from === null
        ? `最后一次改动在${when}之前 ${to} 日内的文件。`
        : to === null
          ? `最后一次改动在${when}之前超过 ${from} 日的文件。`
          : `最后一次改动在${when}之前超过 ${from} 日、${to} 日内的文件。`;
    },
    linesHeading: "线与范围",
    lines: Object.freeze({
      relation: "一条关系，从一个部件指向另一个；线上的词说是什么关系。",
      count: "线旁的数字：作者为这条关系引用的文件数。",
      hub: "粗线通向本图的枢纽：指向它的关系至少三条，且比指向别的任何部件的都多。",
      implied: "短虚线：经其他关系也可到达这里。",
      joint: "线相接处的圆点：一条线止于同一组关系的另一条线上。",
      crossing: "线交叉而不相接处留出的缺口。",
      boundary: "虚线框是所讲仓库的范围，框上是它的名字。",
      planned: "虚线：计划中，尚未实现。",
      retired: "点线：已退役。",
    }),
    outside: (context) =>
      context
        ? "灰底的部件在这个范围之外，或是作为背景带出的相邻部件。"
        : "灰底的部件在这个范围之外。",
    kindsHeading: "本书的种类",
    parts: (count) => `${count} 个`,
  }),
  "zh-TW": Object.freeze({
    title: "怎麼讀圖",
    lead: "每幅圖版都用同一套記號，下面用本書的一個部件講一遍。",
    specimen: (part) => `放大的部件「${part}」，各個區域旁寫著它的名稱。`,
    labels: Object.freeze({
      bar: "色條",
      name: "名稱",
      strip: "條帶",
      kind: "種類",
      count: "數量",
      details: "說明",
    }),
    partHeading: "部件",
    name: (linked) =>
      linked ? "部件的名字。在 PDF 裡點它，開啟它在索引中的條目。" : "部件的名字。",
    part: Object.freeze({
      kind: "圖示和它後面的詞，說這是哪一種部件。",
      count:
        "它擁有的檔案數和這些檔案的總大小，取整到 KB（1 KB 是 1000 位元組）；不擁有檔案的部件沒有條帶和數量。",
      details: "作者寫下的要點；冒號前是哪一方面。",
      bar: "和種類的圖示同色：security 類一色，儲存庫之外的一色，其餘同為一色。",
    }),
    stripHeading: "條帶",
    scale: (size) => `這麼長是 ${size} 的檔案，全書一個比例；再小的部件也留一小段。`,
    band: (from, to, date) => {
      const when = date ? `提交 ${date} ` : "頁尾所指的提交";
      return from === null
        ? `最後一次改動在${when}之前 ${to} 日內的檔案。`
        : to === null
          ? `最後一次改動在${when}之前超過 ${from} 日的檔案。`
          : `最後一次改動在${when}之前超過 ${from} 日、${to} 日內的檔案。`;
    },
    linesHeading: "線與範圍",
    lines: Object.freeze({
      relation: "一條關係，從一個部件指向另一個；線上的詞說是什麼關係。",
      count: "線旁的數字：作者為這條關係引用的檔案數。",
      hub: "粗線通向本圖的樞紐：指向它的關係至少三條，且比指向別的任何部件的都多。",
      implied: "短虛線：經其他關係也可到達這裡。",
      joint: "線相接處的圓點：一條線止於同一組關係的另一條線上。",
      crossing: "線交叉而不相接處留出的缺口。",
      boundary: "虛線框是所講儲存庫的範圍，框上是它的名字。",
      planned: "虛線：規劃中，尚未實現。",
      retired: "點線：已退役。",
    }),
    outside: (context) =>
      context
        ? "灰底的部件在這個範圍之外，或是作為背景帶出的相鄰部件。"
        : "灰底的部件在這個範圍之外。",
    kindsHeading: "本書的種類",
    parts: (count) => `${count} 個`,
  }),
  es: Object.freeze({
    title: "Cómo leer las figuras",
    lead: "Todas las láminas usan el mismo juego de marcas. Esta página las nombra una vez, sobre una pieza de esta obra.",
    specimen: (part) => `La pieza ${part}, ampliada, con cada una de sus zonas nombrada al lado.`,
    labels: Object.freeze({
      bar: "Barra",
      name: "Nombre",
      strip: "Banda",
      kind: "Tipo",
      count: "Recuento",
      details: "Detalles",
    }),
    partHeading: "Una pieza",
    name: (linked) =>
      linked
        ? "El nombre de la pieza. En el PDF, selecciónalo para abrir su entrada en el índice."
        : "El nombre de la pieza.",
    part: Object.freeze({
      kind: "El icono y la palabra que lo sigue dicen qué tipo de pieza es.",
      count:
        "Los archivos que posee la pieza y su tamaño conjunto, redondeado a KB enteros de 1000 bytes; una pieza que no posee archivos no tiene banda ni recuento.",
      details: "Puntos escritos por su autor; antes de los dos puntos, de qué trata el punto.",
      bar: "El color de su icono de tipo: un color para seguridad, uno para lo que queda fuera del repositorio y uno para todo lo demás.",
    }),
    stripHeading: "Su banda",
    scale: (size) =>
      `Una banda de esta longitud son ${size} de archivos, en una sola escala para todas las láminas; la pieza más pequeña aún muestra una hebra.`,
    band: (from, to, date) => {
      const when = date ? `el commit del ${date}` : "el commit que nombra el pie";
      return from === null
        ? `Archivos modificados por última vez dentro de los ${to} días anteriores a ${when}.`
        : to === null
          ? `Archivos modificados por última vez hace más de ${from} días respecto de ${when}.`
          : `Archivos modificados por última vez hace más de ${from} días y dentro de los ${to} días anteriores a ${when}.`;
    },
    linesHeading: "Líneas y fondos",
    lines: Object.freeze({
      relation: "Una relación, de una pieza a otra; las palabras sobre la línea dicen cuál es.",
      count: "El número junto a una línea: los archivos que su autor cita para la relación.",
      hub: "Las líneas gruesas llevan al centro de la lámina: la pieza a la que apuntan tres relaciones o más, y más que a cualquier otra.",
      implied: "Un trazo corto: otra relación también lleva allí.",
      joint: "Un punto donde una línea termina sobre otra de las mismas relaciones.",
      crossing: "Un hueco donde dos líneas se cruzan sin unirse.",
      boundary: "El marco discontinuo es el repositorio descrito; su nombre va sobre el marco.",
      planned: "Discontinua: planificada, aún no construida.",
      retired: "Punteada: retirada.",
    }),
    outside: (context) =>
      context
        ? "Una pieza sobre fondo gris queda fuera de él, o es un vecino mostrado como contexto."
        : "Una pieza sobre fondo gris queda fuera de él.",
    kindsHeading: "Tipos en las láminas",
    parts: (count) => String(count),
  }),
  ko: Object.freeze({
    title: "그림 읽는 법",
    lead: "모든 도판은 같은 기호를 씁니다. 이 쪽은 이 작업의 한 부품 위에서 그 기호들을 한 번에 이름 붙입니다.",
    specimen: (part) => `확대한 부품 ${part}, 각 영역 옆에 이름이 적혀 있습니다.`,
    labels: Object.freeze({
      bar: "색띠",
      name: "이름",
      strip: "띠",
      kind: "종류",
      count: "개수",
      details: "세부 사항",
    }),
    partHeading: "부품",
    name: (linked) =>
      linked
        ? "부품의 이름입니다. PDF에서 선택하면 색인의 해당 항목이 열립니다."
        : "부품의 이름입니다.",
    part: Object.freeze({
      kind: "아이콘과 그 뒤의 단어가 어떤 종류의 부품인지 말합니다.",
      count:
        "부품이 가진 파일 수와 그 파일들의 총 크기이며, 1000바이트 단위 KB로 반올림합니다. 파일을 가진 것이 없는 부품에는 띠와 개수가 없습니다.",
      details: "작성자가 적은 요점이며, 콜론 앞은 그 요점이 다루는 항목입니다.",
      bar: "종류 아이콘과 같은 색입니다. 보안 종류는 한 색, 저장소 밖의 것은 한 색, 나머지는 모두 한 색입니다.",
    }),
    stripHeading: "띠",
    scale: (size) =>
      `이만큼 긴 띠는 파일 ${size}이고, 모든 도판이 한 눈금을 씁니다. 가장 작은 부품도 가는 조각은 보입니다.`,
    band: (from, to, date) => {
      const when = date ? `커밋 ${date} ` : "꼬리말에 적힌 커밋";
      return from === null
        ? `마지막 변경이 ${when}이전 ${to}일 이내인 파일.`
        : to === null
          ? `마지막 변경이 ${when}이전 ${from}일을 넘어선 파일.`
          : `마지막 변경이 ${when}이전 ${from}일을 넘고 ${to}일 이내인 파일.`;
    },
    linesHeading: "선과 바탕",
    lines: Object.freeze({
      relation: "한 부품에서 다른 부품으로 가는 관계이며, 선 위의 단어가 어떤 관계인지 말합니다.",
      count: "선 옆의 숫자는 작성자가 그 관계에 인용한 파일 수입니다.",
      hub: "굵은 선은 도판의 중심으로 이어집니다. 세 개 이상의 관계가 가리키고, 다른 어느 부품보다 많이 가리키는 부품입니다.",
      implied: "짧은 파선: 다른 관계로도 그곳에 이어집니다.",
      joint: "한 선이 같은 관계의 다른 선 위에서 끝나는 곳의 점입니다.",
      crossing: "두 선이 이어지지 않고 교차하는 곳의 틈입니다.",
      boundary: "점선 틀이 설명하는 저장소이며, 틀 위에 이름이 있습니다.",
      planned: "파선: 계획 중이며 아직 구현되지 않음.",
      retired: "점선: 폐기됨.",
    }),
    outside: (context) =>
      context
        ? "회색 바탕의 부품은 그 범위 밖에 있거나, 맥락으로 보여 주는 이웃 부품입니다."
        : "회색 바탕의 부품은 그 범위 밖에 있습니다.",
    kindsHeading: "도판의 종류",
    parts: (count) => String(count),
  }),
});
keyedByLanguage("the reading page's words", GUIDE);
