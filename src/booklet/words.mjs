import { platesWordsOf } from "../plates/words.mjs";
import { keyedByLanguage, wordsOf } from "../locale.mjs";

/**
 * The words the portrait booklet sets itself, in each language a model may be read in. The booklet prints the
 * plates' words wherever the two carriers say the same thing — its name, the contents, the overview, the scope and
 * its limits, the page and the data — and this table holds only what the booklet alone prints: the view page's
 * labels and hints, the figure's key, the parts chapter, and the note on reading.
 *
 * `parts` names the entities the plates' index calls components. The accepted Chinese sample page sets 部件, and
 * those bytes are the acceptance, so the simplified Chinese keeps 部件; the other languages keep the word their
 * plates uses, so that one reader meets one name for one thing.
 * @typedef {{
 *   before: string, beforeLead: string, parts: string, partsLead: string,
 *   shown: string, trimmed: string,
 *   otherCarriers: string, marks: string, back: string, zoom: string,
 *   figure: (title: string, question: string) => string,
 *   uses: string, usedBy: string, relation: string, hub: string, implied: string, joint: string, crossing: string,
 *   planned: string, retired: string, boundary: string, outsidePart: string, cited: string,
 *   cardSample: string, cardStrip: string, cardName: string, cardDetails: string, cardKind: string, cardCount: string,
 *   builtFrom: string, editedBy: string, publisher: string, matrix: string, license: string,
 *   landscape: string,
 *   viewMark: string, viewPlace: string, partsPlace: string,
 * }} BookletWords
 */

/**
 * The two places are templates that cross into Typst as plain text: `%n` is the view's number, `%t` the number of
 * views, and `%r` the pages of the parts chapter. A function would not survive the record's JSON.
 */

/** @type {Readonly<Record<string, Readonly<BookletWords>>>} */
const WORDS = Object.freeze({
  en: Object.freeze({
    before: "Before you read",
    beforeLead: "What this booklet draws, what it leaves out, and how to read its figures",
    parts: "Parts",
    partsLead: "Each part once: what it does, what it relates to, and the pages it stands on",
    shown: "The parts of this view",
    trimmed: "further details on pages %r",
    otherCarriers: "The same work in other forms",
    marks: "Reading a figure",
    back: "In the overview:",
    zoom: "Tap a part's card in a figure to open its entry at the back, and a page's step to return to the overview.",
    figure: (title, question) => `${title}. ${question}`,
    uses: "uses",
    usedBy: "used by",
    relation: "calls or starts",
    hub: "a relation into the figure's central part, the part most of its relations lead to, drawn heavier",
    implied:
      "a relation that other relations of the figure already lead to, drawn in short dashes and numbered in parentheses",
    joint: "lines that join, with a dot where one ends on the other",
    crossing: "lines that cross without joining, with a gap in one",
    planned: "a part or a relation that is planned",
    retired: "a part or a relation that is retired",
    boundary: "the edge of the described repository",
    outsidePart: "a part outside the repository",
    cited: "the number beside a line: how many files the relation cites",
    cardStrip:
      "strip: its length is the size of the files the part owns; its colours, how long before the commit each file last changed",
    cardName: "name",
    cardDetails: "details",
    cardKind: "kind",
    cardSample:
      "a part's card: its name and its kind, always printed; the page prints no strip of files, and its details stand in the parts chapter",
    cardCount: "files and their size",
    builtFrom: "Built from",
    matrix:
      "matrix: each row is a part that acts, the numbers heading the columns are the parts it acts on, and a cell says what the relation does",
    editedBy: "Edited by",
    publisher: "Published with",
    license: "Licence",
    landscape: "Landscape plates",
    viewMark: "View",
    viewPlace: "View %n/%t",
    partsPlace: "Parts %r",
  }),
  "zh-CN": Object.freeze({
    before: "读之前",
    beforeLead: "这本册子画了什么、没画什么，图怎么读",
    parts: "部件",
    partsLead: "每个部件一条：说明、关系，和它出现的页",
    shown: "本视图的部件",
    trimmed: "各部件其余细节见第 %r 页",
    otherCarriers: "同一作品的其他形式",
    marks: "图怎么读",
    back: "总览：",
    zoom: "点图里的部件卡片，翻到它在册末的说明；点页码旁的步骤名，回到总览。",
    figure: (title, question) => `${title}。${question}`,
    uses: "调用",
    usedBy: "被调用",
    relation: "调用或启动",
    hub: "通向中心部件的关系，画得更粗；中心部件是一幅图里被最多关系指向的部件",
    implied: "经图中其他关系也能到达的关系，画成短虚线，编号加括号",
    joint: "相接的线：一条止于另一条，交点画圆点",
    crossing: "交叉而不相接的线：其中一条在交点处断开",
    planned: "计划中的部件和关系",
    retired: "已退役的部件和关系",
    boundary: "所述仓库的边界",
    outsidePart: "仓库外的部件",
    cited: "线旁的数字：这条关系引用了几个文件",
    cardStrip: "条带：长度是部件拥有的文件大小，颜色是每个文件最后改动距提交多久",
    cardName: "名称",
    cardDetails: "说明",
    cardKind: "类别",
    cardSample: "部件的卡片：名称和类别必印；这一页不印文件条带，细节在部件章",
    cardCount: "文件数和大小",
    builtFrom: "依据",
    matrix: "矩阵：每行是发起关系的部件，列头的编号是它作用到的部件，格子里写这条关系做什么",
    editedBy: "编辑",
    publisher: "出版工具",
    license: "许可证",
    landscape: "横版图册",
    viewMark: "视图",
    viewPlace: "视图 %n/%t",
    partsPlace: "部件 %r",
  }),
  "zh-TW": Object.freeze({
    before: "讀之前",
    beforeLead: "這本冊子畫了什麼、沒畫什麼，圖怎麼讀",
    parts: "元件",
    partsLead: "每個元件一條：說明、關係，和它出現的頁",
    shown: "本視圖的元件",
    trimmed: "各元件其餘細節見第 %r 頁",
    otherCarriers: "同一作品的其他形式",
    marks: "圖怎麼讀",
    back: "總覽：",
    zoom: "點圖裡的元件卡片，翻到它在冊末的說明；點頁碼旁的步驟名，回到總覽。",
    figure: (title, question) => `${title}。${question}`,
    uses: "呼叫",
    usedBy: "被呼叫",
    relation: "呼叫或啟動",
    hub: "通向中心元件的關係，畫得更粗；中心元件是一幅圖裡被最多關係指向的元件",
    implied: "經圖中其他關係也能到達的關係，畫成短虛線，編號加括號",
    joint: "相接的線：一條止於另一條，交點畫圓點",
    crossing: "交叉而不相接的線：其中一條在交點處斷開",
    planned: "計畫中的元件和關係",
    retired: "已退役的元件和關係",
    boundary: "所述儲存庫的邊界",
    outsidePart: "儲存庫外的元件",
    cited: "線旁的數字：這條關係引用了幾個檔案",
    cardStrip: "條帶：長度是元件擁有的檔案大小，顏色是每個檔案最後改動距提交多久",
    cardName: "名稱",
    cardDetails: "說明",
    cardKind: "類別",
    cardSample: "元件的卡片：名稱和類別必印；這一頁不印檔案條帶，細節在元件章",
    cardCount: "檔案數和大小",
    builtFrom: "依據",
    matrix: "矩陣：每列是發起關係的元件，欄首的編號是它作用到的元件，格子裡寫這條關係做什麼",
    editedBy: "編輯",
    publisher: "出版工具",
    license: "授權條款",
    landscape: "橫版圖冊",
    viewMark: "視圖",
    viewPlace: "視圖 %n/%t",
    partsPlace: "元件 %r",
  }),
  es: Object.freeze({
    before: "Antes de leer",
    beforeLead: "Qué dibuja este cuaderno, qué deja fuera y cómo leer sus figuras",
    parts: "Componentes",
    partsLead:
      "Cada componente una vez: qué hace, con qué se relaciona y las páginas donde aparece",
    shown: "Las partes de esta vista",
    trimmed: "más detalles en las páginas %r",
    otherCarriers: "La misma obra en otros formatos",
    marks: "Cómo leer una figura",
    back: "En el panorama:",
    zoom: "Toca la tarjeta de un componente en una figura para abrir su ficha al final, y el paso de una página para volver al panorama.",
    figure: (title, question) => `${title}. ${question}`,
    uses: "usa",
    usedBy: "usado por",
    relation: "llama o inicia",
    hub: "una relación hacia el componente central de la figura, al que llegan más relaciones, trazada con más grosor",
    implied:
      "una relación a la que ya llevan otras relaciones de la figura, trazada con guiones cortos y numerada entre paréntesis",
    joint: "líneas que se unen, con un punto donde una termina en la otra",
    crossing: "líneas que se cruzan sin unirse, con un corte en una de ellas",
    planned: "un componente o una relación previstos",
    retired: "un componente o una relación retirados",
    boundary: "el borde del repositorio descrito",
    outsidePart: "un componente fuera del repositorio",
    cited: "el número junto a una línea: cuántos archivos cita la relación",
    cardStrip:
      "franja: su longitud es el tamaño de los archivos del componente; sus colores, cuánto antes del commit cambió cada archivo",
    cardName: "nombre",
    cardDetails: "detalles",
    cardKind: "tipo",
    cardSample:
      "la tarjeta de un componente: su nombre y su tipo; sus detalles están en el capítulo de componentes",
    cardCount: "archivos y su tamaño",
    builtFrom: "A partir de",
    matrix:
      "matriz: cada fila es un componente que actúa, los números que encabezan las columnas son los componentes sobre los que actúa, y una celda dice qué hace la relación",
    editedBy: "Edición de",
    publisher: "Publicado con",
    license: "Licencia",
    landscape: "Edición apaisada",
    viewMark: "Vista",
    viewPlace: "Vista %n/%t",
    partsPlace: "Componentes %r",
  }),
  ko: Object.freeze({
    before: "읽기 전에",
    beforeLead: "이 책자가 무엇을 그리고 무엇을 빼는지, 그림을 읽는 법",
    parts: "구성 요소",
    partsLead: "구성 요소마다 한 번: 하는 일, 관계, 그리고 나오는 쪽",
    shown: "이 보기의 구성 요소",
    trimmed: "세부 사항은 %r쪽 참조",
    otherCarriers: "같은 작품의 다른 형태",
    marks: "그림 읽는 법",
    back: "개요에서:",
    zoom: "그림에서 구성 요소 카드를 눌러 책자 끝의 설명으로 가고, 쪽의 단계 이름을 눌러 개요로 돌아갑니다.",
    figure: (title, question) => `${title}. ${question}`,
    uses: "사용",
    usedBy: "사용됨",
    relation: "호출 또는 시작",
    hub: "그림의 중심 구성 요소(가장 많은 관계가 향하는 구성 요소)로 가는 관계, 더 굵게 그림",
    implied: "그림의 다른 관계로도 이어지는 관계, 짧은 점선으로 그리고 번호를 괄호로 묶음",
    joint: "이어지는 선: 한 선이 다른 선에서 끝나는 곳에 점",
    crossing: "이어지지 않고 교차하는 선: 한 선이 교차점에서 끊김",
    planned: "계획한 구성 요소와 관계",
    retired: "폐기한 구성 요소와 관계",
    boundary: "설명한 저장소의 경계",
    outsidePart: "저장소 밖의 구성 요소",
    cited: "선 옆의 숫자: 이 관계가 인용한 파일 수",
    cardStrip:
      "띠: 길이는 구성 요소가 가진 파일 크기, 색은 각 파일이 커밋 전 얼마나 오래전에 바뀌었는지",
    cardName: "이름",
    cardDetails: "설명",
    cardKind: "종류",
    cardSample:
      "구성 요소의 카드: 이름과 종류는 반드시 싣고, 이 쪽은 파일 막대를 싣지 않으며 설명은 구성 요소 장에 있습니다",
    cardCount: "파일 수와 크기",
    builtFrom: "근거",
    matrix:
      "행렬: 각 행은 관계를 시작하는 구성 요소, 열 머리의 번호는 그 관계가 향하는 구성 요소, 칸은 관계가 하는 일",
    editedBy: "편집",
    publisher: "출판 도구",
    license: "라이선스",
    landscape: "가로판",
    viewMark: "보기",
    viewPlace: "보기 %n/%t",
    partsPlace: "구성 요소 %r",
  }),
});

keyedByLanguage("booklet words", WORDS);

/**
 * The booklet's words for a language: the plates' words, which the booklet shares, with the booklet's own written
 * over them. A language the table does not hold is a fault at import, not a fallback.
 * @param {string} locale
 * @returns {Readonly<BookletWords & { colon: string } & Omit<ReturnType<typeof platesWordsOf>, keyof BookletWords | "colon">>}
 */
export const bookletWordsOf = (locale) =>
  Object.freeze({
    ...platesWordsOf(locale),
    // The entry's separator belongs to the language, so it is read from src/locale.mjs rather than stated here.
    colon: wordsOf(locale).colon,
    ...WORDS[locale],
  });
