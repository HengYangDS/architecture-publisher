// Architecture Publisher: the portrait booklet, the accepted design of 2026-12-02 (v6.1; ASKS 139–150; the text
// committee of 2026-12-04). A page of the rethinking-work book's proportion, 1:√2, 900 × 1272 pt: one page a screen on
// a tablet held upright, two side by side on a computer. A view page reads from the top: number, title (34/44),
// question (17/26); the figure, as tall as the words leave; the answer at the display size (24/34); a rule; the parts
// the figure first shows, each as its name, its kind and its details in one justified paragraph (15/24), in two
// columns balanced by measured height. A view is one page (ASKS 150): where every detail cannot fit, the entries carry
// the first details of each part and the rest stand in the parts' chapter, one tap away. Every text runs the block's
// full width, justified. Every size stands once in the house's `book` tokens, which this class reads whole; it sets the
// pages from the booklet's record (`record.mjs`) and places nothing by hand. The tokens are the house class's, read
// there beside the shared table and the model, so that one page of this house reads them and this file takes them from
// it as the colophon page does.
#import "house.typ": _house, _shared, green, ink, paper, rule, soft

#let _record = json(sys.inputs.at("record", default: "booklet.json"))
#let _w = _record.words

// The house's faces. A Chinese edition sets its reading text in the one sans, so that a Latin word in a Chinese
// sentence takes the sentence's face, not a serif beside a sans; an English edition keeps the serif.
#let sans = (_house.faces.sans, _house.faces.han)
#let serif = if _record.unspaced { sans } else { (_house.faces.serif, _house.faces.han) }
#let display = if _record.unspaced { sans } else { (_house.faces.display, _house.faces.han) }
#let accent = green

// The page's measures, one owner: the house's `book` group; everything else is derived here.
#let book = _house.book
#let page-width = book.page.width * 1pt
#let page-height = book.page.height * 1pt
#let side = book.page.side * 1pt
#let head = book.page.head * 1pt
#let foot = book.page.foot * 1pt
#let block-width = page-width - 2 * side
#let body-height = page-height - head - foot
// A length in points: the product the class scales a token's number by, so that no width holds a number of its own.
#let _k = 1pt
// Named spacing — the view page's vertical rhythm, read from the house's `book.gaps` (committee 2026-12-04); every
// gap in a view page is one of these, and none is written again here.
#let gap = book.gaps
#let sp-s  = gap.s * _k   // number → title; entry name → kind
#let sp-m  = gap.m * _k   // title → question
#let sp-l  = gap.l * _k   // question → answer; answer → figure
// The vertical grid, read from the tokens: every pitch in book.sizes is a multiple of it. Not named grid, which would hide Typst's own grid function.
#let snap = book.grid * 1pt
// The answer's own block: tinted paper, an accent edge at its left and its inset, read from the house's `book.answer`
// (the holder, 2026-12-05: 「为何不能加个块装底色」; the rethinking-work book sets a passage so).
#let answer-tint = rgb(book.answer.tint)
#let answer-edge = book.answer.edge * _k
#let answer-inset = book.answer.inset * _k
#let answer-lift = book.answer.lift * _k
#let gapless = book.split.gap * 1pt
#let hair = book.rules.hair * 1pt
// Every role of the house's `book.sizes`, read once: the sizes the pages set their text in, by name.
#let roles = (
  book.sizes
    .pairs()
    .map(((name, role)) => (name, (size: role.size * 1pt, pitch: role.pitch * 1pt)))
    .to-dict()
)
// The cover sets its question and answer in the house's measure; every page's body text runs the block's full width.
#let text-measure = _house.edition.measure * roles.reading.size
#let lang = if _record.unspaced { "zh" } else { "en" }

/// How far justification may open or close a line: the house's limits (`_limits` of `overview/house.typ`).
#let limits = (spacing: (min: 80% + 0pt, max: 125% + 0pt), tracking: (min: -0.012em, max: 0.025em))

/// Text in one role: its size, its pitch as the line's box, justified when it runs over a line.
#let in-role(name, face: serif, fill: ink, weight: "regular", justify: true, hyphenate: true, body) = {
  let role = roles.at(name)
  set text(font: face, size: role.size, fill: fill, weight: weight, top-edge: .8em, bottom-edge: -.2em, lang: lang,
    hyphenate: hyphenate, costs: (hyphenation: 40%, runt: 150%))
  set par(leading: role.pitch - role.size, spacing: role.pitch - role.size, justify: justify,
    linebreaks: "optimized", justification-limits: limits)
  body
}
/// The text column at the block's left and, beside it, the margin column.
// One block of text across the whole block; the margin column of v5 is gone (2026-12-03, ASKS 139–145): every
// answer and every part's details is set to the page's full measure, so no side of the page is left empty.
#let across(body, link-to: none) = block(width: 100%, above: 0pt, below: 0pt, {
  if link-to != none { link(link-to, body) } else { body }
  box(width: 0pt, height: 0pt)
})

/// The running line at the head of every page but the cover: the folio and the work's name,
/// both at the page's outer edge — the left of an even page, the right of an odd one — so the edge between two facing
/// pages stays quiet; the hairline under it. The name is text, not a link to the contents: a page's header is an
/// artifact in a tagged PDF, and PDF/UA-1 holds that artifacts carry no links (2026-12-04). The contents stays
/// reachable from the outline.
#let running = context {
  let n = here().page()
  if n > 1 {
    [#metadata(("head", n, here().position().y.pt())) <booklet-band>]
    set text(font: sans, size: roles.running.size, fill: soft, top-edge: .8em, bottom-edge: -.2em)
    let name = _record.work.title
    context [#metadata(n) <booklet-folio>]
    let folio = text(fill: ink)[#n]
    if calc.even(n) { align(left)[#folio#h(14pt)#name] } else { align(right)[#name#h(14pt)#folio] }
    v(6pt)
    line(length: 100%, stroke: hair + rule)
  }
}
/// The foot of every page but the cover: the release and date at the left, the section and the page's place in it at
/// the right. The folio stands in the head alone, the release in the foot alone.
#let page-foot() = context {
  let n = here().page()
  if n == 1 { return }
  let w = _record.work
  let stamp = if w.release != none or w.date != none {
    (if w.release != none { w.release } else { "" }) + (if w.date != none { " · " + w.date } else { "" })
  } else { none }
  let vw = _record.views.find(v => locate(label("view-" + v.id)).page() == n)
  let parts-from = locate(<parts>).page()
  let place = if vw != none {
    _w.viewPlace.replace("%n", vw.number).replace("%t", str(_record.views.len()))
  } else if n >= parts-from {
    let hi = locate(label(_shared.labels.end)).page()
    let range = if parts-from == hi { str(hi) } else { str(parts-from) + "–" + str(hi) }
    _w.partsPlace.replace("%r", range)
  } else { none }
  [#metadata(("foot", n, here().position().y.pt())) <booklet-band>]
  v(5pt)
  line(length: 100%, stroke: hair + rule)
  v(4pt)
  grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
    box({
      context [#metadata((page: n, text: stamp, x: here().position().x.pt())) <booklet-foot>]
      if stamp != none { text(font: sans, size: roles.foot.size, fill: soft)[#stamp] }
    }),
    box({
      context [#metadata((page: n, text: place, x: here().position().x.pt())) <booklet-foot>]
      if place != none { text(font: sans, size: roles.foot.size, fill: soft)[#place] }
    }))
}

#set document(title: _record.work.title)
#set page(width: page-width, height: page-height, fill: paper,
  margin: (x: side, top: head, bottom: foot), header: running, header-ascent: 30pt, footer: page-foot())
#set text(font: serif, fill: ink, lang: lang)
#show heading: it => it.body
#show link: set text(fill: accent)

/// A page's title, recorded in the PDF's outline.
#let titled(label-name, body) = [#heading(level: 1, outlined: true, bookmarked: true, body) #label(label-name)]
// View title: view number on its own line (12 pt accent, sp-s below), then the title at the house's title role.
// Non-view pages pass no number and get a plain title.
#let title-text(number: none, body) = {
  if number != none {
    block(above: 0pt, below: sp-s,
      text(font: display, size: roles.viewNumber.size, weight: "semibold", fill: accent, tracking: 0.08em, top-edge: .8em, bottom-edge: -.2em)[#number])
  }
  block(above: 0pt, below: 0pt,
    par(justify: false, leading: roles.title.pitch - roles.title.size,
      text(font: display, size: roles.title.size, weight: "semibold", fill: ink, top-edge: .8em, bottom-edge: -.2em,
           costs: (runt: 2000%), hyphenate: false)[#body]))
}
#let page-title(label-name, body) = {
  titled(label-name, title-text(body))
  v(20pt)
}
#let label-line(body) = in-role("running", face: sans, fill: soft, justify: false)[#body]

// 1. The cover: the work's name, its question and its answer, and what it was built from.
#let fact(name, value) = if value != none and value != "" {
  grid(columns: (120pt, 1fr), column-gutter: 16pt,
    label-line(name), in-role("running", face: sans, justify: false, hyphenate: false)[#value])
  v(6pt)
}
#let cover() = page(header: none, footer: none)[
  #let w = _record.work
  #label-line(_w.edition)
  #v(1fr)
  #line(length: 80pt, stroke: _house.weights.cover * _k + accent)
  #v(36pt)
  #titled("cover", in-role("cover", face: display, justify: false, hyphenate: false)[#w.title])
  #v(40pt)
  #block(width: text-measure, in-role("coverQuestion", face: display, fill: accent, justify: false, hyphenate: false)[#w.question])
  #if w.summary != none and w.summary != "" {
    v(28pt)
    context [#metadata((here().page(), here().position().y.pt())) <booklet-cover>]
    in-role("reading")[#w.summary]
  }
  #v(1.618fr)
  #line(length: 100%, stroke: _house.weights.rule * _k + rule)
  #v(20pt)
  #fact(_w.builtFrom, [#w.repository #if w.release != none [#w.release] · #w.commit #if w.date != none [· #w.date]])
  #fact(_w.editedBy, w.editors.join(_w.list))
  #fact(_w.publisher, w.publisher)
  #fact(_w.license, w.license)
  #let files = _record.at("files", default: (:))
  #fact(_w.otherCarriers, [#for (i, (name, file)) in files.pairs().enumerate() { if i > 0 [ · ]; box[#name #link(file)[#file]] }])
]

// 2. The contents: one row a page or chapter, its number in the margin's place at the left.
#let contents() = page[
  #page-title("contents")[#_w.contents]
  #let row(target, number, name, lead) = link(target, block(width: 100%, breakable: false, above: 0pt, below: 0pt, {
    set text(fill: ink)
    grid(columns: (56pt, 1fr, auto), column-gutter: (0pt, 24pt), inset: (y: 8pt), align: (left + top, left + top, right + top),
      in-role("reading", face: display, fill: accent, justify: false)[#text(size: roles.contentsNumber.size)[#number]],
      [#in-role("reading", weight: "bold", justify: false, hyphenate: false)[#name]
       #if lead != none { v(3pt); in-role("caption", face: sans, fill: soft, justify: false)[#lead] }],
      in-role("reading", face: sans, fill: soft, justify: false)[#context locate(target).page()])
    line(length: 100%, stroke: hair + rule)
  }))
  #line(length: 100%, stroke: hair + rule)
  #row(<before>, "", _w.before, _w.beforeLead)
  #if _record.overview != none { row(<overview>, "", _w.overview, _record.overview.claim) }
  #for vw in _record.views { row(label("view-" + vw.id), vw.number, vw.title, vw.question) }
  #row(<parts>, "", _w.parts, _w.partsLead)
]

// 3. Before reading: what the booklet covers and leaves out, and how to read a figure — the booklet's only key.
#let key-card() = {
  let dye = _house.dye
  box(width: 260pt, height: 74pt, fill: rgb(_house.figure.card), stroke: _house.strokes.card * _k + rgb(_house.figure.cardStroke), radius: 3pt)[
    #place(left + top, dy: 10pt, rect(width: 4pt, height: 54pt, fill: accent))
    #place(left + top, dx: 16pt, dy: 10pt, text(font: sans, size: roles.keyCard.size, weight: "bold", fill: ink)[#_w.cardName])
    #place(left + top, dx: 16pt, dy: 34pt, stack(dir: ltr,
      rect(width: 30pt, height: 7pt, fill: rgb(dye.new)), rect(width: 50pt, height: 7pt, fill: rgb(dye.mid)), rect(width: 70pt, height: 7pt, fill: rgb(dye.old))))
    #place(left + top, dx: 16pt, dy: 50pt, text(font: sans, size: roles.keyMeta.size, fill: soft)[#_w.cardKind])
    #place(right + top, dx: -12pt, dy: 50pt, text(font: sans, size: roles.keyMeta.size, fill: soft)[#_w.cardCount])
  ]
}
#let key-line(stroke, words, arrow: true) = grid(columns: (110pt, 1fr), column-gutter: 16pt, align: horizon,
  box(width: 110pt, height: 16pt, {
    place(left + horizon, line(length: 100pt, stroke: stroke))
    if arrow { place(right + horizon, dx: -4pt, polygon(fill: stroke.paint, (0pt, -4.5pt), (8pt, 0pt), (0pt, 4.5pt))) }
  }),
  in-role("caption", face: sans, justify: false)[#words])
#let before() = page[
  #page-title("before")[#_w.before]
  #let w = _record.work
  #let scope = w.scope
  #if scope != none { label-line(_w.scope); v(6pt); in-role("reading")[#scope]; v(22pt) }
  #if w.limits.len() > 0 {
    label-line(_w.limits); v(6pt)
    for caveat in w.limits { in-role("reading")[#caveat]; v(8pt) }
  }
  #v(36pt)
  #line(length: 100%, stroke: hair + rule)
  #v(gapless)
  #titled("marks", in-role("reading", face: sans, weight: "bold", justify: false)[#_w.marks])
  #v(16pt)
  // The key's weights and dashes are the table of lines' own rows: a relation's stroke, a relation into the hub at
  // its factor, the boundary's stroke and its dash.
  #let row = _house.lines.rows.emphasis
  #let relation = _house.lines.rows.relation
  #let boundary = _house.lines.rows.boundary
  #grid(columns: (1fr, 1fr), column-gutter: 32pt,
    [#key-card()
     #v(10pt)
     #in-role("caption", face: sans)[#_w.cardStrip]
     #v(12pt)
     #let dye = _house.dye
     #set text(font: sans, size: roles.caption.size, fill: ink)
     #grid(columns: 7, column-gutter: 6pt, align: horizon,
       text(fill: soft)[#_record.key.since],
       ..range(3).map(i => (
         rect(width: 22pt, height: 9pt, fill: rgb((dye.new, dye.mid, dye.old).at(i))),
         pad(right: 8pt)[#_record.key.ages.at(i)])).flatten())],
    [#key-line(relation.stroke * _k + ink, _w.relation)
     #v(4pt)
     #key-line(relation.stroke * row.factor * _k + ink, _w.hub)
     #v(4pt)
     #key-line((paint: ink, thickness: relation.stroke * _k, dash: _house.lines.rows.planned.dash.map(l => l * _k)), _w.planned)
     #v(4pt)
     #key-line((paint: ink, thickness: relation.stroke * _k, dash: _house.lines.rows.retired.dash.map(l => l * _k)), _w.retired)
     #v(4pt)
     #key-line((paint: rgb(_house.figure.boundary), thickness: boundary.stroke * _k, dash: boundary.dash.map(l => l * _k)), [#_w.boundary (#_record.key.boundary)], arrow: false)
     #v(4pt)
     #grid(columns: (110pt, 1fr), column-gutter: 16pt, align: horizon,
       box(width: 100pt, height: 22pt, fill: rgb(_house.figure.outside), stroke: _house.strokes.card * _k + rgb(_house.figure.outsideStroke), radius: 3pt),
       in-role("caption", face: sans, justify: false)[#_w.outsidePart])
     #v(6pt)
     #in-role("caption", face: sans, justify: false)[3 #h(6pt) #_w.cited]
     // The matrix's own line, where the work draws a figure as one.
     #if _record.views.any(vw => vw.figure != none and vw.figure.at("kind", default: none) == "matrix") {
       v(10pt)
       grid(columns: (110pt, 1fr), column-gutter: 16pt, align: top,
         grid(columns: (25pt,) * 4, rows: (11pt,) * 2, stroke: _house.strokes.cellRule * _k + rgb(_house.figure.cardStroke),
           ..range(8).map(i => if i == 2 or i == 5 { rect(width: 100%, height: 100%, fill: rgb(_house.figure.outside), stroke: none) } else { [] })),
         in-role("caption", face: sans, justify: false)[#_w.matrix])
     }])
  #v(22pt)
  #in-role("caption", face: sans, fill: soft)[#_w.zoom]
]

// 4. The overview: the claim as the chapter's title, its lead, then the course read down the text column — each step's
// label and text, its stations, with the view it leads to in the margin — then the statement's further blocks.
#let view-number(id) = {
  let found = _record.views.find(one => one.id == id)
  if found == none { none } else { found.number }
}
#let to-view(id) = if id != none and view-number(id) != none {
  link(label("view-" + id), in-role("caption", face: sans, justify: false)[#text(fill: soft)[→] #text(weight: "bold")[#view-number(id)]])
}
#let overview-station(st) = in-role("reading", justify: false)[
  #box(baseline: -.1em, circle(radius: 3.2pt, stroke: _house.weights.smallRing * _k + accent, fill: paper))
  #h(7pt)
  #text(weight: "bold")[#st.label]
  #if st.at("note", default: none) != none { text(font: sans, size: roles.caption.size, fill: soft)[#st.at("note")] }
  #if st.at("view", default: none) != none and view-number(st.view) != none {
    link(label("view-" + st.view))[#text(font: sans, size: roles.caption.size)[#view-number(st.view)]]
  }]
#let overview-block(b) = block(breakable: true, width: 100%, above: 0pt, below: 20pt, {
  block(sticky: true, above: 0pt, below: 0pt, in-role("reading", justify: false)[#text(weight: "bold")[#b.title]])
  if b.at("note", default: none) != none { v(3pt); in-role("caption", face: sans, fill: soft)[#b.note] }
  if b.at("items", default: ()).len() > 0 {
    v(5pt)
    grid(columns: (auto, 1fr), column-gutter: 12pt, row-gutter: 5pt,
      ..b.items.map(((term, value)) => (
        in-role("caption", face: sans, weight: "bold", fill: soft, justify: false)[#term],
        in-role("caption", face: sans)[#value])).flatten())
  }
  for st in b.at("stations", default: ()) {
    v(5pt)
    overview-station(st)
    let pass = b.pass
    if pass != none and pass.after == st.id { v(2pt); in-role("caption", face: sans, fill: accent, justify: false)[↓ #pass.label] }
    let aside = b.aside
    if aside != none and aside.from == st.id { v(2pt); in-role("caption", face: sans, fill: accent, justify: false)[↘ #aside.label] }
  }
  if b.at("text", default: none) != none { v(5pt); in-role("reading")[#b.text] }
})
#let overview-chapter() = {
  pagebreak(weak: true)
  let o = _record.overview
  titled("overview", title-text(o.claim))
  v(16pt)
  in-role("reading")[#o.lead]
  v(30pt)
  for (i, s) in o.course.steps.enumerate() {
    block(breakable: true, width: 100%, above: 0pt, below: 26pt, [
      #in-role("reading", justify: false)[#text(weight: "bold", fill: accent)[#str(i + 1)]#h(12pt)#text(weight: "bold")[#s.label] #to-view(s.at("view", default: none))]
      #if s.at("note", default: none) != none { v(4pt); in-role("caption", face: sans, fill: soft)[#s.note] }
      #if s.at("text", default: none) != none { v(6pt); in-role("reading")[#s.text] }
      #for st in s.stations {
        v(5pt)
        if "branches" in st {
          block(stroke: (left: _house.weights.stem * _k + accent), inset: (left: 14pt, top: 2pt, bottom: 2pt),
            stack(spacing: 6pt, ..st.branches.map(b => overview-station(b))))
        } else { overview-station(st) }
      }
      #for t in s.tracks { v(4pt); in-role("caption", face: sans, fill: accent, justify: false)[‖ #t] }
      #for p in s.passes { v(4pt); in-role("caption", face: sans, fill: accent, justify: false)[↓ #p.label] }
      #for sp in s.spurs { v(4pt); in-role("caption", face: sans, fill: soft, justify: false)[⤷ #text(weight: "bold", fill: ink)[#sp.label] #sp.at("note", default: "")] }
      #for l in s.lines { v(4pt); in-role("caption", face: sans, fill: soft)[→ #l.to.join(_w.list)#_w.colon#l.label] }
    ])
  }
  // The course's own text closes the course, before the statement's further blocks.
  if o.course.text != none { in-role("reading", fill: soft)[#o.course.text]; v(26pt) }
  if o.blocks.len() > 0 {
    v(6pt)
    line(length: 100%, stroke: book.rules.rule * _k + rule)
    v(18pt)
    for b in o.blocks { overview-block(b) }
  }
}

// 5. A view's page, read from the top as one page: its number and title, its question, with the step it belongs to in
// the margin; then its figure, composed for the frame of about half the body (the engine's tall-frame composer) and
// set at its own size — or, for a view no figure fits, reduced uniformly by the factor it was composed at — never
// stretched, centred.
/// A view page's head: number line + title (title-text), then sp-m, then the question in soft, at the house's
/// question role, ragged. The back-link (↖ overview) is appended inline after the question text.
#let view-head(vw, title) = {
  title
  v(sp-m)
  block(above: 0pt, below: 0pt,
    par(justify: false, leading: roles.question.pitch - roles.question.size,
      text(font: sans, size: roles.question.size, weight: "regular", fill: soft, top-edge: .8em, bottom-edge: -.2em)[#vw.question#if vw.step != none [#h(.6em)#link(<overview>, text(size: roles.running.size, fill: soft, hyphenate: false)[↖ #_w.back #vw.step.label])]]))
}
// 5. A view's page, read from the top as one page in four bands (the page's own form, 2026-12-05): the head the page
// sets (the work's name inward, the folio outward); the statement — the number, the title, the question and the answer
// at the house's answer role; the figure, set at the block's width with its height the drawing's; and the foot the
// page sets. The parts' chapter is the one place a view's parts are listed, so the page carries no list of its own
// (the holder, 2026-12-05: the list under the figure repeated what the figure shows). The answer closes on the block's
// foot, the paper the page does not use standing between the figure and the answer. Every band begins on the 2 pt
// grid: each measured block is rounded up to it, and every gap is a token, so the positions hold without a nudge. A
// view is one page (ASKS 150).
/// A length rounded up to the page's 2 pt grid.
#let on-grid(h) = calc.ceil(h.pt() / snap.pt()) * snap
/// A band's mark, for the tests that read the page back: which view, which band, the page, where it begins, and
/// whatever the band adds — for the figure's band, how tall the drawing stands in it and how far down it starts.
#let band-mark(vw, name, extra: (:)) = context {
  [#metadata((view: vw, band: name, page: here().page(), top: here().position().y.pt(), ..extra)) <booklet-band>]
}
/// The answer: one passage on tinted paper, an accent edge at its left, justified across the block less the block's
/// inset (the holder, 2026-12-05: 「为何不能加个块装底色」; the rethinking-work book sets a passage apart). It follows
/// the figure, and a page whose figure needs the room sets it at the small role before its drawing shrinks.
#let view-body(vw, size: roles.answer.size, pitch: roles.answer.pitch) = {
  if vw.summary != none {
    block(width: 100%, fill: answer-tint, radius: 0pt, stroke: (left: answer-edge + accent),
      inset: (x: answer-inset, y: answer-lift), above: 0pt, below: 0pt,
      par(justify: true, leading: pitch - size, linebreaks: "optimized", justification-limits: limits,
        text(font: serif, size: size, lang: lang, costs: (hyphenation: 40%, runt: 150%))[#vw.summary]))
  }
}
#let view-page(vw) = {
  pagebreak(weak: true)
  context {
    let head-c = view-head(vw, titled("view-" + vw.id, title-text(number: vw.number)[#vw.title]))
    // Every block a band sets is rounded up to the grid, so that the band after it begins on the grid.
    let head-h = on-grid(measure(block(width: block-width, head-c)).height)
    let f = vw.figure
    let nat-h = if f != none { f.height * 1pt } else { 0pt }
    let nat-w = if f != none { f.width * 1pt } else { 0pt }
    // A view is one page (ASKS 150). Its plate is the figure at the block's width, its height the drawing's, and the
    // answer under it; the parts' chapter is the one place a view's parts are listed (the holder, 2026-12-05: the
    // list under the figure repeated what the figure shows). The answer takes the house's answer role, and the small
    // role where the figure needs the room its lines take.
    let ways = ((a: roles.answer, form: "reading"), (a: roles.answerSmall, form: "small"))
    let try(w) = {
      let ah = if vw.summary != none { on-grid(measure(block(width: block-width, view-body(vw, size: w.a.size, pitch: w.a.pitch))).height) } else { 0pt }
      (..w, ah: ah, room: body-height - head-h - ah - sp-l - sp-m)
    }
    // The figure's height at the block's width: the drawing scaled up to fill the block across.
    let need = if f == none { 0pt } else { nat-h * (block-width / nat-w) }
    let tried = ways.map(try)
    let fitting = tried.filter(t => t.room >= need)
    let pick = if fitting.len() > 0 { fitting.first() } else { tried.last() }
    // A view is one page (ASKS 150): the class sets no continuation page. A view whose words leave no room for the
    // figure even in the last way — or, with no figure, leave the body's content taller than the body — is refused,
    // and the view's own statements have to be shortened.
    if pick.room < 0pt {
      panic("booklet_view_overflow: view " + vw.number + " " + vw.title + " leaves the page " + str(int(calc.round((0pt - pick.room).pt()))) + "pt short of the room it needs")
    }
    // The figure fills the block's width; its height follows the drawing, so a page that cannot hold the drawing at
    // its own height shrinks it proportionally as the last resort — the words have already given all they can. A view
    // the composer refuses keeps no figure, and takes no band either: its answer follows the statement at once.
    let s = if f != none {
      let sw = block-width / nat-w
      if need <= pick.room { sw } else { calc.min(sw, pick.room / nat-h) }
    } else { 0 }
    let figh = nat-h * s
    // The paper the page does not put into its plate stands between the figure and the answer, so the answer's last
    // line closes on the block's foot: the page reads from the statement down to one bottom edge, and the slack is
    // one interval rather than a pool under the foot.
    let spare = pick.room - figh
    // The form this page took — the role its answer was set in — named for the tests.
    [#metadata((view: vw.number, form: if vw.shown.len() == 0 { "none" } else { pick.form }, size: pick.a.size.pt())) <booklet-form>]
    // The statement band: the number, the title and the question. The figure stands right under the question, the
    // page's leading statement, and the answer follows the figure on tinted paper (the holder, 2026-12-05).
    band-mark(vw.number, "statement")
    block(width: block-width, height: head-h, above: 0pt, below: 0pt, head-c)
    v(sp-l)
    // The figure's band: the drawing at the block's width, its height its own. A view the composer refuses keeps no
    // band: its answer follows the statement at once.
    if f != none {
      band-mark(vw.number, "figure", extra: (drawn: figh.pt(), offset: 0, height: figh.pt()))
      let fig-w = nat-w * s
      let dx = (block-width - fig-w) / 2
      block(width: 100%, height: figh, above: 0pt, below: 0pt, breakable: false, {
        place(left + top, dx: dx, dy: 0pt, image(f.file, width: fig-w, height: figh, alt: f.at("alt", default: none)))
        for c in f.cards {
          // A card links to its part's entry in the chapter, and stands unlinked where the chapter has none, rather
          // than point at a label the document does not set.
          let target = if _record.kinds.any(k => k.parts.any(p => p.id == c.id)) {
            label("part-" + c.id)
          } else { none }
          let card = box(width: c.w * 1pt * s, height: c.h * 1pt * s)
          place(left + top, dx: dx + c.x * 1pt * s, dy: c.y * 1pt * s,
            if target != none { link(target, card) } else { card })
        }
      })
    }
    // The answer's band: the view's words on tinted paper, closing on the block's foot under the figure.
    if vw.summary != none {
      v(sp-m + spare)
      band-mark(vw.number, "answer", extra: (height: pick.ah.pt()))
      block(width: 100%, height: pick.ah, above: 0pt, below: 0pt, view-body(vw, size: pick.a.size, pitch: pick.a.pitch))
    }
  }
}

// 6. The parts: a reference in two columns across the block, entries flowing from column to column and page to page at
// one spacing; a kind's heading and a part's name stay with what follows them; one term column for the whole book.
/// A relation's target part, linked to its entry in the chapter, or its words plain where the chapter lists no such
/// part (a model may cite a part its kinds do not hold), rather than point at a label the document does not set.
#let part-link(id, body) = {
  if _record.kinds.any(k => k.parts.any(p => p.id == id)) { link(label("part-" + id), body) } else { body }
}
#let part-entry(p, term) = block(breakable: false, width: 100%, above: 0pt, below: 18pt, {
  block(above: 0pt, below: 5pt, grid(columns: (1fr, auto), column-gutter: 8pt,
    [#in-role("caption", face: sans, weight: "bold", justify: false)[#text(size: roles.entryLabel.size)[#p.label]] #label("part-" + p.id)],
    in-role("running", face: sans, justify: false)[#for (i, id) in p.views.enumerate() {
      let vw = _record.views.find(one => one.id == id)
      if vw != none { if i > 0 [ · ]; link(label("view-" + id))[#vw.number] }
    }]))
  block(above: 0pt, below: 0pt, {
    grid(columns: (term, 1fr), column-gutter: 10pt, row-gutter: 6pt,
      ..p.details.map(((name, value)) => (
        in-role("caption", face: sans, weight: "bold", fill: soft, justify: false)[#text(hyphenate: false, name)],
        in-role("caption", face: sans)[#value])).flatten())
    v(6pt)
    let relate(arrow, items) = for r in items {
      in-role("running", face: sans, fill: soft, justify: false)[#arrow #part-link(r.id, [#r.label]) #r.what]
      v(2pt)
    }
    relate("→", p.uses)
    relate("←", p.usedBy)
  })
})
#let parts() = {
  pagebreak(weak: true)
  page-title("parts")[#_w.parts]
  in-role("caption", face: sans, fill: soft)[#_w.partsLead #h(1em) → #_w.uses #h(.6em) ← #_w.usedBy]
  v(20pt)
  context {
    let names = _record.kinds.map(k => k.parts.map(p => p.details.map(d => d.at(0)))).flatten()
    let widest = names.fold(0pt, (w, n) =>
      calc.max(w, measure(in-role("caption", face: sans, weight: "bold", justify: false, hyphenate: false)[#n]).width))
    let term = calc.min(widest, book.terms.widest * roles.caption.size)
    columns(2, gutter: 32pt, {
      for k in _record.kinds {
        let heading = if _record.unspaced { k.label } else { upper(k.label.clusters().first()) + k.label.clusters().slice(1).join() }
        block(sticky: true, above: 6pt, below: 12pt, in-role("reading", face: sans, fill: accent, justify: false)[#heading])
        for p in k.parts { part-entry(p, term) }
      }
    })
  }
}

// Prose sets its quotations in corner brackets: the model's words reach the page with Western curly quotes, and the
// page sets them as a Chinese book does (the holder, 2026-12-05: 「用「名词」这种」). One rule sets every page.
#show "“": "「"
#show "”": "」"

#cover()
#contents()
#before()
#if _record.overview != none { overview-chapter() }
#for vw in _record.views { view-page(vw) }
#parts()
// The mark after the last page is the booklet's end, which the publisher reads the number of pages from.
#[#metadata(none) #label(_shared.labels.end)]
