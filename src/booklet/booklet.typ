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
#import "house.typ": _house, _shared, corner-quotes, green, ink, paper, rule, soft

#let _record = json(sys.inputs.at("record", default: "booklet.json"))
#let _w = _record.words

// The house's faces. A Chinese plates sets its reading text in the one sans, so that a Latin word in a Chinese
// sentence takes the sentence's face, not a serif beside a sans; an English plates keeps the serif.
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

/// A length rounded up to the page's 2 pt grid.
#let on-grid(h) = calc.ceil(h.pt() / snap.pt()) * snap
// The answer's own block: tinted paper, an accent edge at its left and its inset, read from the house's `book.answer`
// (the holder, 2026-12-05: 「为何不能加个块装底色」; the rethinking-work book sets a passage so).
#let answer-tint = rgb(_house.figure.tint)
#let answer-edge = book.answer.edge * _k
#let answer-inset = book.answer.inset * _k
#let answer-lift = book.answer.lift * _k
#let gapless = gap.xl * _k
#let hair = book.rules.hair * 1pt
// Every role of the house's `book.sizes`, read once: the sizes the pages set their text in, by name.
#let roles = (
  book.sizes
    .pairs()
    .map(((name, role)) => (name, (size: role.size * 1pt, pitch: role.pitch * 1pt)))
    .to-dict()
)
// The cover sets its question and answer in the house's measure; every page's body text runs the block's full width.
#let text-measure = _house.plates.measure * roles.reading.size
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
  #label-line(_w.plates)
  #v(1fr)
  #line(length: 80pt, stroke: _house.weights.cover * _k + accent)
  #v(36pt)
  #titled("cover", in-role("cover", face: display, justify: false, hyphenate: false)[#w.title])
  #v(40pt)
  #block(width: text-measure, in-role("coverQuestion", face: display, fill: accent, justify: true, hyphenate: false)[#w.question])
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
// A page draws no measured facts: a card carries its name and its kind, and its details stand in the parts chapter, so
// the key draws a card at the size and type the figures draw one, in the order they set it, and explains no strip, no
// age and no count of cited files (the holder, 2026-12-08; the committee's decision of 2026-12-09, 4 and 8).
// The key draws at the figures' own size: a figure is drawn in px, `pixelsPerPoint` of them to the point, and the
// strokes of its cards, cells and boundary are the house's in px.
#let px = 1pt / _house.plate.pixelsPerPoint
#let key-card() = {
  let c = _record.at("card", default: none)
  if c != none {
    let k = book.keyCard
    let edge = k.edge * _k
    let inset = k.inset * _k
    box(width: c.width * 1pt, height: c.height * 1pt, fill: rgb(_house.figure.card),
      stroke: _house.strokes.card * px + rgb(_house.figure.cardStroke), radius: k.radius * _k)[
      #place(left + top, dx: inset, dy: inset,
        rect(width: edge, height: c.height * 1pt - 2 * inset, fill: accent))
      #place(left + top, dx: 2 * inset, dy: inset,
        text(font: sans, size: roles.keyCard.size, weight: "bold", fill: ink)[#_w.cardName])
      #place(left + top, dx: 2 * inset, dy: inset + roles.keyCard.size + k.nameGap * _k,
        text(font: sans, size: roles.keyMeta.size, fill: soft)[#_w.cardKind])
    ]
  }
}
// The key's samples, each as wide as its column (`book.keyLine`). A row is one paragraph, set as the plates' key sets
// a mark (`_mark` of `overview/house.typ`): the sample in a box of no height on the caption's first line, centred on
// the middle of a capital there (`mark.middle`), so a line, its arrowhead and the words beside them share one middle,
// and a caption of two lines hangs under its first, clear of the sample's column. A region's sample is one line of the
// caption tall; the rows stand one caption pitch apart, as the lines of a paragraph do, and a small gap more, so no
// sample reaches the next.
#let key-length = book.keyLine.length * _k
#let key-row(sample, words) = in-role("caption", face: sans, justify: false, hyphenate: false, {
  set par(hanging-indent: key-length + sp-m)
  box(width: key-length, height: 0pt, place(left + horizon, dy: -_house.mark.middle * 1em, sample))
  h(sp-m)
  words
})
/// A relation's line as the figures draw it (the record's `key.wire`): its stroke and colour, and the arrowhead it ends
/// inside, as long as it is tall, so that the line runs into the head's middle and the head's tip ends the sample.
#let key-wire(look) = {
  let (weight, arrow, paint) = (look.stroke * _k, look.arrow * _k, rgb(look.color))
  let dash = look.at("dash", default: none)
  box(width: key-length, height: arrow, {
    place(left + horizon, line(length: key-length - arrow + weight, stroke: (paint: paint, thickness: weight,
      dash: if dash == none { none } else { dash.map(length => length * _k) })))
    place(left + top, dx: key-length - arrow, polygon(fill: paint, (0pt, 0pt), (arrow, arrow / 2), (0pt, arrow)))
  })
}
/// Two lines as the figures draw them where they meet, at a plain line's weight and colour: one ending on the other
/// with the joint's dot, or the upright broken by the gap either side of the other, each from its row of the table
/// of lines.
#let key-meet(look, dot: false) = {
  let (weight, paint, mid) = (look.stroke * _k, rgb(look.color), roles.caption.size / 2)
  let (radius, gap) = (_house.lines.rows.joint.dot * weight, _house.lines.rows.crossing.gap * weight)
  box(width: key-length, height: roles.caption.size, {
    place(left + top, dy: mid, line(length: key-length, stroke: weight + paint))
    if dot {
      place(left + top, dx: key-length / 2, dy: mid, line(length: mid, angle: 90deg, stroke: weight + paint))
      place(left + top, dx: key-length / 2 - radius, dy: mid - radius, circle(radius: radius, fill: paint))
    } else {
      place(left + top, dx: key-length / 2, line(length: mid - gap, angle: 90deg, stroke: weight + paint))
      place(left + top, dx: key-length / 2, dy: mid + gap, line(length: mid - gap, angle: 90deg, stroke: weight + paint))
    }
  })
}
/// A region as the figures draw one: one line of the caption tall, at the card's radius.
#let key-region(stroke: none, fill: none) = rect(width: key-length, height: roles.caption.size, radius: book.keyCard.radius * _k, stroke: stroke, fill: fill)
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
  #v(sp-m)
  // The key draws every row of the table of lines its figures can draw: a relation's line, one into the hub and one
  // other relations already lead to (`key.wire`), two lines joined at a dot and two crossing at a gap, a part or a relation planned or retired, in the dash its row names
  // for the key, the boundary's region at its stroke and dash, and a part outside as its card is drawn. The figure's
  // card carries a planned or a retired part in the same dash, so the row is the key's own. A row no figure of this
  // book draws is not named.
  #let drawn(row) = _record.at("lines", default: ()).contains(row)
  #let wire = _record.at("wire", default: none)
  #let relation = _house.lines.rows.relation
  #let boundary = _house.lines.rows.boundary
  #let state(name, paint) = line(length: key-length, stroke: (paint: paint, thickness: relation.stroke * px,
    dash: _house.lines.rows.at(name).keyDash))
  #let shown(name) = _house.lines.rows.at(name).key != none
  #let rows = (
    if wire != none and drawn("relation") { (key-wire(wire.plain), _w.relation) },
    if wire != none and drawn("emphasis") { (key-wire(wire.heavy), _w.hub) },
    if wire != none and drawn("implied") { (key-wire(wire.faint), _w.implied) },
    if wire != none and drawn("joint") { (key-meet(wire.plain, dot: true), _w.joint) },
    if wire != none and drawn("crossing") { (key-meet(wire.plain), _w.crossing) },
    if shown("planned") { (state("planned", rgb(_house.palette.mid)), _w.planned) },
    if shown("retired") { (state("retired", rgb(_house.figure.retired)), _w.retired) },
    if drawn("boundary") {
      (key-region(stroke: (paint: rgb(_house.figure.boundary), thickness: boundary.stroke * px,
        dash: boundary.dash.map(length => length * px))), [#_w.boundary (#box[#_record.key.boundary])])
    },
    (key-region(fill: rgb(_house.figure.outside), stroke: _house.strokes.card * px + rgb(_house.figure.outsideStroke)),
      _w.outsidePart),
  ).filter(row => row != none)
  #grid(columns: (1fr, 1fr), column-gutter: gap.xl * _k,
    [#key-card()
     #if _record.at("card", default: none) != none [#v(sp-s) #in-role("caption", face: sans, fill: soft, hyphenate: false)[#_w.cardSample]]],
    [#rows.map(((sample, words)) => key-row(sample, words)).join(v(sp-s))
     // The matrix's own sample, where the work draws a figure as one: four columns of two cells, ruled as a matrix
     // rules its cells, set at the top of its caption, which runs over several lines.
     #if _record.views.any(vw => vw.figure != none and vw.figure.at("kind", default: none) == "matrix") {
       v(sp-s)
       grid(columns: (key-length, 1fr), column-gutter: sp-m, align: top,
         grid(columns: (key-length / 4,) * 4, rows: (key-length / 8,) * 2,
           stroke: _house.strokes.cellRule * px + rgb(_house.figure.cardStroke),
           ..range(8).map(i => if i == 2 or i == 5 { rect(width: 100%, height: 100%, fill: rgb(_house.figure.outside), stroke: none) } else { [] })),
         in-role("caption", face: sans, justify: false)[#_w.matrix])
     }])
  #v(sp-l)
  #in-role("caption", face: sans, fill: soft)[#_w.zoom]
]

// 4. The overview: one page of course chart. The claim is the chapter's title, its lead one passage of reading, and
// the course a line of steps down the page: each step's name and words, the stations it runs in parallel as lanes
// across to the text, and every line the statement draws leaving a station for the steps it reaches — down the page's
// right rail for the steps below it, back up the left for the steps above. All of it is the model's structure set at
// one step of the house's type: the largest step whose rows fit the band, and a chart no step holds is refused by
// name, never scaled (the committee's decision of 2026-12-09, 6). Every coordinate is measured or read from a token.
#let course = book.overview
#let view-number(id) = {
  let found = _record.views.find(one => one.id == id)
  if found == none { none } else { found.number }
}
/// One step of the chart's type: its roles from the house's reading role times the step, and the measures those
/// imply, each a declared ratio in `book.overview`.
#let course-roles(step) = {
  let body = roles.reading.size * step
  (
    body: body,
    name: body * course.name,
    note: body * course.note,
    lane: body * course.lane,
    gap: body * course.gap,
    node: body * 0.6,
    spine: body * 1.75,
    text: body * 3.85,
    rail: body * 2,
    width: block-width - body * 7.35,
  )
}
/// A step's name: its label, its note, and the view it leads to, linked where the document sets that page.
#let course-name(st, R) = block(width: 100%, above: 0pt, below: 0pt)[
  #text(font: sans, weight: "bold", size: R.name, fill: accent)[#st.label]
  #if st.at("note", default: none) != none [#h(.4em)#text(font: sans, size: R.note, fill: soft)[#st.note]]
  #if st.at("view", default: none) != none and view-number(st.view) != none [
    #h(.6em)#link(label("view-" + st.view))[#text(font: sans, size: R.note, fill: soft)[#_w.viewMark #view-number(st.view)]]
  ]
]
/// A step's own words, one passage under its name.
#let course-text(st, R) = if st.at("text", default: none) == none { none } else {
  block(width: 100%, above: 0pt, below: 0pt,
    par(justify: true, leading: R.body * 0.5, linebreaks: "optimized", justification-limits: limits,
      text(font: serif, size: R.body, fill: soft, lang: lang)[#st.text]))
}
/// A station of a step that runs in parallel: one lane's name and words, and the line that leaves it, if one does.
#let course-lane(t, R, mark) = block(width: 100%, above: 0pt, below: 0pt)[
  #grid(columns: (R.name * 2.2, 1fr), column-gutter: R.note * .6,
    align: (left + horizon, left + horizon),
    text(font: sans, weight: "bold", size: R.note, fill: ink)[#t.label],
    {
      text(font: sans, size: R.note * .92, fill: soft)[#t.at("note", default: "")]
      if t.at("view", default: none) != none and view-number(t.view) != none [
        #h(.5em)#link(label("view-" + t.view))[#text(font: sans, size: R.note * .92, fill: soft)[#_w.viewMark #view-number(t.view)]]
      ]
    })
  #if mark != none [
    #v(R.note * .18)
    #text(font: sans, size: R.note * .88, fill: rgb(_house.figure.boundary))[#mark.glyph #mark.label]
  ]
]
/// A lane's height: the lane, and the line's own row where one leaves it.
#let course-lane-height(R, mark) = R.lane + (if mark == none { 0pt } else { R.note * 1.9 })

#let overview-chapter() = {
  pagebreak(weak: true)
  let o = _record.overview
  let head-c = titled("overview", title-text(o.claim))
  context {
    let head = block(width: block-width, head-c)
    let head-h = on-grid(measure(head).height)
    let lead = block(width: block-width, in-role("reading")[#o.lead])
    let lead-h = on-grid(measure(lead).height)
    let band = body-height - head-h - lead-h - 2 * sp-l
    let steps = o.course.steps
    // Each line leaves one point of the course; the point is a station (or the step itself), and its targets are steps.
    let point-of(id) = {
      for (i, st) in steps.enumerate() {
        if st.id == id { return (step: i, lane: -1) }
        for (k, t) in st.at("stations", default: ()).enumerate() {
          for p in t.at("branches", default: (t,)) { if p.id == id { return (step: i, lane: k) } }
        }
      }
      none
    }
    // The lines, each with the point it leaves, the steps it reaches, and the side it runs on: right for the steps
    // below it, left for the steps above.
    let lines = o.course.at("lines", default: ()).map(l => {
      let from = point-of(l.from)
      let to = l.to.map(id => point-of(id)).filter(p => p != none).map(p => p.step)
      (label: l.label, from: from, to: to)
    }).filter(l => l.from != none and l.to.len() > 0)
    // The line a station carries, if one leaves it: its glyph turns up or down with the steps it reaches.
    let mark-at(i, k) = {
      let hit = lines.find(l => l.from.step == i and l.from.lane == k)
      if hit == none { none } else {
        let up = hit.to.any(t => t <= i)
        (glyph: if up { "↗" } else { "↘" }, label: hit.label)
      }
    }
    // The rows a step sets: its name, then its words, or its lanes one under another.
    // A step is measured at the column it is set in (`R.width`), not at the block's: set narrower than it is
    // measured, a name wraps to more lines than its row holds and the course's rows run into one another.
    let rows-at(R) = steps.enumerate().map(((i, st)) => {
      let nh = measure(block(width: R.width, course-name(st, R))).height
      let lanes = st.at("stations", default: ())
      let under = if lanes.len() > 0 {
        lanes.enumerate().map(((k, t)) => course-lane-height(R, mark-at(i, k))).sum()
      } else {
        let tb = course-text(st, R)
        if tb == none { 0pt } else { R.name * .4 + measure(block(width: R.width, tb)).height }
      }
      nh + under
    })
    // The largest step whose rows and gaps fit the band: the type grows to the page before the paper does.
    let pick = none
    for step in course.steps {
      let R = course-roles(step)
      let rows = rows-at(R)
      if rows.sum() + R.gap * (steps.len() - 1) <= band { pick = (R: R, rows: rows) }
    }
    // A course too long for the band at every step is set smaller as a whole, as a landscape plate shrinks its
    // figure, and never continued on a second page (the holder, 2026-12-10: 「预览我没有允许多页。必须是一页，但
    // 是允许像横版那样缩小」). It keeps the smallest step's roles, its gaps at their own measure, and one scale.
    if pick == none {
      let R = course-roles(course.steps.last())
      pick = (R: R, rows: rows-at(R))
    }
    let R = pick.R
    let rows-h = pick.rows.sum()
    // What the rows leave goes into the steps' own gaps, so the course runs from under the lead to the block's foot;
    // a course of one step has no gap to distribute. The gaps give way before the rows do: a course longer than its
    // band tightens them first, as the landscape tightens its own spacing, and keeps its type and its width; only rows
    // that overrun the band by themselves are set smaller as a whole, never continued on a second page (the holder,
    // 2026-12-10: 「预览我没有允许多页。必须是一页，但是允许像横版那样缩小」).
    let gap-h = if steps.len() > 1 { calc.max(0pt, (band - rows-h) / (steps.len() - 1)) } else { 0pt }
    let tight = rows-h > band
    let share = if tight { (band / rows-h) * 100% } else { 100% }
    let room = if tight { rows-h } else { band }
    let tops = ()
    let y = 0pt
    for r in pick.rows { tops.push(y); y += r + gap-h }
    let name-hs = steps.enumerate().map(((i, st)) => measure(block(width: R.width, course-name(st, R))).height)
    // Each lane's top inside its step: under the name, one lane after another.
    let lane-tops(i, R) = {
      let out = ()
      let y = tops.at(i) + name-hs.at(i) + R.name * .4
      for (k, t) in steps.at(i).at("stations", default: ()).enumerate() {
        out.push(y)
        y += course-lane-height(R, mark-at(i, k))
      }
      out
    }
    // A point's height on the page: its step's top plus the lane's own middle, or the step's name line.
    let point-y(p, R) = if p.lane < 0 { tops.at(p.step) + R.node } else {
      lane-tops(p.step, R).at(p.lane) + R.lane / 2
    }
    let dot = (paint: rgb(_house.figure.boundary), thickness: book.course.dot * _k, dash: "densely-dotted")
    let point = rgb(_house.figure.boundary)
    let arrow(x, y, dir) = place(top + left, dx: x, dy: y - R.note * .22, polygon(
      fill: point,
      (if dir < 0 { R.note * .62 } else { 0pt }, 0pt),
      (if dir < 0 { 0pt } else { R.note * .62 }, R.note * .22),
      (if dir < 0 { R.note * .62 } else { 0pt }, R.note * .44),
    ))
    let arrow-down(x, y) = place(top + left, dx: x - R.note * .22, dy: y, polygon(
      fill: point,
      (0pt, 0pt), (R.note * .44, 0pt), (R.note * .22, R.note * .62),
    ))
    [#metadata((view: "overview", page: here().page(), step: R.body.pt(), height: band.pt(), fit: float(share / 100%))) <booklet-overview>]
    let course-body = block(width: block-width, height: room, {
        // The course's spine: from the first step's node to the last, an arrow at its foot.
        place(top + left, line(
          start: (R.spine, tops.first() + R.node),
          end: (R.spine, tops.last() + R.node),
          stroke: book.course.track * _k + accent,
        ))
        arrow-down(R.spine, tops.last() + R.node + R.note * .35)
        for (i, st) in steps.enumerate() {
          // The node: a rounded square where the step runs in parallel, a ring otherwise.
          let lanes = st.at("stations", default: ()).len() > 0
          place(top + left, dx: R.spine - R.node, dy: tops.at(i), block(
            width: 2 * R.node, height: 2 * R.node,
            radius: if lanes { R.node * .22 } else { 100% },
            stroke: book.course.stem * _k + accent,
            fill: if lanes { accent } else { paper },
          )[#align(center + horizon, text(font: display, size: R.note + 2pt, fill: if lanes { paper } else { accent })[#(i + 1)])])
          place(top + left, dx: R.text, dy: tops.at(i), block(width: R.width, course-name(st, R)))
          if lanes {
            for (k, t) in st.at("stations", default: ()).enumerate() {
              let ly = lane-tops(i, R).at(k) + R.lane / 2
              place(top + left, line(start: (R.spine, ly), end: (R.text - R.note * .8, ly), stroke: book.course.lane * _k + soft))
              place(top + left, dx: R.text, dy: lane-tops(i, R).at(k), block(width: R.width, course-lane(t, R, mark-at(i, k))))
            }
          } else {
            let tb = course-text(st, R)
            if tb != none {
              place(top + left, dx: R.text, dy: tops.at(i) + name-hs.at(i) + R.name * .4, block(width: R.width, tb))
            }
          }
        }
        // Every line the statement draws: out of its point, down the right rail to the steps below it and back up the
        // left for the steps above, each target short-circuited into its node.
        let rail-x = R.text + R.width + R.rail
        for l in lines {
          let y0 = point-y(l.from, R)
          let down = l.to.filter(t => t > l.from.step)
          let up = l.to.filter(t => t <= l.from.step)
          if down.len() > 0 {
            let y1 = tops.at(down.last()) + R.node
            place(top + left, line(start: (R.spine, y0), end: (rail-x, y0), stroke: dot))
            place(top + left, line(start: (rail-x, y0), end: (rail-x, y1), stroke: dot))
            for t in down {
              let yb = tops.at(t) + R.node
              place(top + left, line(start: (rail-x - R.node * 1.9, yb), end: (rail-x, yb), stroke: dot))
            }
          }
          if up.len() > 0 {
            let y2 = tops.at(up.first()) + R.node
            place(top + left, line(start: (R.spine, y0), end: (R.node * .7, y0), stroke: dot))
            place(top + left, line(start: (R.node * .7, y0), end: (R.node * .7, y2), stroke: dot))
            place(top + left, line(start: (R.node * .7, y2), end: (R.spine - R.node - R.note * .6, y2), stroke: dot))
            arrow(R.spine - R.node - R.note * .62, y2, -1)
          }
        }
    })
    block(width: block-width, height: body-height, breakable: false, {
      place(top + left, head)
      place(top + left, dy: head-h + sp-l, lead)
      place(top + left, dy: head-h + lead-h + 2 * sp-l,
        if tight { scale(origin: top + left, x: share, y: share, course-body) } else { course-body })
    })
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
    // The composer already draws the figure inside the band this page leaves, or in a frame raised by the house's
    // declared ladder and set on the page reduced by the same share, and crops it to its own ink: the page places the
    // drawing once and is no second compositor. A figure composed in a raised frame is drawn smaller than composed,
    // and its own type may stand below the page's smallest printed type: many parts make the figure smaller and no
    // page loses its figure (the specification, "A view no measure holds keeps its figure"; the holder, 2026-12-05:
    // 「组件多就缩小啊，怎么会放不下？」). The share the page drew it at stands in the page's `booklet-form` metadata.
    // A view the composer refuses keeps no figure and no band.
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

// Prose sets its quotations in corner brackets, by the one rule the house class states for every presentation.
#show: corner-quotes

#cover()
#contents()
#before()
#if _record.overview != none { overview-chapter() }
#for vw in _record.views { view-page(vw) }
#parts()
// The mark after the last page is the booklet's end, which the publisher reads the number of pages from.
#[#metadata(none) #label(_shared.labels.end)]
