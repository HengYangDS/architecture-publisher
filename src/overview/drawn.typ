// The overview drawn by the publisher from the statement a model makes (`src/model/overview.mjs`).
//
// Nothing here is placed by an author. The masthead names the work; the course runs across the first band, its
// steps as wide as their stations need; the other blocks follow in the order stated, in rows of two halves or three
// thirds, each as tall as it is set. The page is laid out at the house's spacing, and at a closer one, with narrower
// gaps, when the first reaches below the foot; a page that fits at neither is refused with the first block that
// does not fit. Below the claim, the page keeps three sizes at either spacing: step names and block titles to read
// across a room; names, notes, texts and items to read on a screen; labels, track names and plate numbers to read
// when zoomed. The height the rows leave is shared between them, so
// the last row ends at the foot. Every text is set with the house class's primitives,
// which record its box for the publisher's checks; a note or a text of more than one line is justified.

#import "house.typ": *

// The overview page's line pitch: the house's, or the one its style states (house.typ, `_overview-pitch`), which the
// masthead and the body both measure and set by.
#let _pitch = _overview-pitch

#let _left = margin
#let _width = page-width - 2 * margin
// The lowest a block may reach: clear of the rule above the foot.
#let _limit = _frame.rule - 16pt
#let _gutter = 48pt
/// The fewest items of a list that may stand in two columns.
#let _list-columns = 6
#let _track = 22pt
#let _whole-down(d) = calc.floor(d / _module) * _module
#let _whole-up(d) = calc.ceil(d / _module) * _module
/// The gutter between the cells of a row: 48 points between halves, 56 between thirds, which makes a third of the
/// page a whole number of modules too.
#let _cell-gutter(n) = if n == 3 { 56pt } else { _gutter }

/// The spacings of the page, at the house's spacing (0) and at the closer one (1): the gaps between the regions of a
/// band, between rows and between the items of facts. Notes, texts and items keep the text's size and pitch at
/// either. An item of a fact follows the one before it at the pitch of a line and its spacing's item gap, so a list
/// reads as one text in two columns.
#let _spacing = (
  (head: 24pt, note: 24pt, channel: 24pt, label: 24pt, line: 16pt, under: 24pt, text: 24pt, row: 30pt, item: 8pt,
    first: 24pt, lead: 24pt),
  (head: 21pt, note: 21pt, channel: 21pt, label: 21pt, line: 14pt, under: 21pt, text: 21pt, row: 14pt, item: 7pt,
    first: 21pt, lead: 21pt),
  // Closer spacings for a page style whose faces set wider than the house's: the same sizes, narrower gaps.
  (head: 18pt, note: 18pt, channel: 18pt, label: 18pt, line: 12pt, under: 18pt, text: 18pt, row: 8pt, item: 6pt,
    first: 18pt, lead: 18pt),
  (head: 15pt, note: 15pt, channel: 15pt, label: 15pt, line: 10pt, under: 15pt, text: 15pt, row: 4pt, item: 5pt,
    first: 15pt, lead: 15pt),
)

/// A line through the given points, recorded with its width for the publisher's check that no text lies under a line.
#let _seg(..pts, w: _line.line, c: ink, dash: none) = {
  seg(..pts, w: w, c: c, dash: dash)
  [#metadata((kind: "line", points: pts.pos().map(p => (p.at(0).pt(), p.at(1).pt())), w: w.pt())) #label(_shared.labels.line)]
}

/// A rule across a row or a block, recorded as a line.
#let _hrule(y, x0: margin, x1: page-width - margin) = {
  hrule(y, x0: x0, x1: x1)
  [#metadata((kind: "line", points: ((x0.pt(), y.pt()), (x1.pt(), y.pt())), w: _line.rule.pt())) #label(_shared.labels.line)]
}

/// An arrowhead pointing down or up at (x, y), recorded as a line as wide as its base.
#let _down(x, y, c: ochre, s: 5pt) = {
  down(x, y, c: c, s: s)
  [#metadata((kind: "line", points: ((x.pt(), (y - s).pt()), (x.pt(), y.pt())), w: (s * 1.2).pt())) #label(_shared.labels.line)]
}
#let _up(x, y, c: ochre, s: 5pt) = {
  up(x, y, c: c, s: s)
  [#metadata((kind: "line", points: ((x.pt(), y.pt()), (x.pt(), (y + s).pt())), w: (s * 1.2).pt())) #label(_shared.labels.line)]
}

/// A ring on a course, recorded as a mark of its kind, with its width, for the publisher's checks.
#let _ring(x, y, r: 5pt, w: _line.ring, c: green) = {
  ring(x, y, r: r, w: w, c: c)
  [#metadata((kind: "ring", x: x.pt(), y: y.pt(), r: r.pt(), w: w.pt())) #label(_shared.labels.mark)]
}

/// The name a step or a station is shown by: its label, or the model's label for the part it is.
#let _name(point) = if point.at("label", default: none) != none { point.label } else { label-of(point.part) }

/// How far below its first baseline a text set within w ends, at its line pitch, justified when `spread`: measured
/// on the box the class sets it in. Needs context.
#let _depth(body, w, size: "text", font: sans, weight: "regular", pitch: _pitch, spread: false) = {
  if body == none { return 0pt }
  measure(wrapped(body, w, (font: font, size: sizes.at(size), weight: weight, stretch: 100%), pitch: pitch,
    spread: spread)).height
}

/// The widest line a text takes unwrapped. Needs context.
#let _natural(body, size: "text", weight: "regular", font: sans) = measure(
  text(font: font, size: sizes.at(size), weight: weight, body),
).width

/// A text in the text's size and pitch: a note, a text, a term's text. A text in the regular weight is running
/// text and is justified where it takes more than one line; a term, a name and a column's title, in semibold, are
/// labels and are set as they are.
#let _set(x, b, body, fill: ink, weight: "regular", w: none) = tx(x, b, body, size: "text", pitch: _pitch,
  fill: fill, weight: weight, w: w, spread: weight == "regular")
#let _deep(body, w, weight: "regular") = _depth(body, w, size: "text", pitch: _pitch, weight: weight,
  spread: weight == "regular")

/// The number of the plate that enlarges a step or a block that names `view`, or none: the plates' plates by the
/// views they hold, which the spacing carries. Its width with the gap before it, and the number set after a name
/// that ends at x on the baseline b: in the plates a link to that plate's page.
#let _plate(g, entry) = {
  let view = entry.at("view", default: none)
  if view == none { none } else { g.at("plates", default: (:)).at(view, default: none) }
}
#let _number-gap = 8pt
#let _number-room(number) = if number == none { 0pt } else {
  _number-gap + _natural(number, size: "small", weight: "semibold")
}
#let _numbered(number, x, b) = if number == none { none } else {
  tx(x + _number-gap, b, if _in-plates { link(label(_shared.key + number), number) } else { number }, size: "small",
    weight: "semibold", fill: green)
}

/// A point's name in semibold within w, with the number of the plate that enlarges it after it; and how deep the
/// name is, the number's room left.
#let _named(g, point, x, b, w) = {
  let number = _plate(g, point)
  let room = w - _number-room(number)
  tx(x, b, _name(point), weight: "semibold", w: room, pitch: _pitch)
  _numbered(number, x + calc.min(_natural(_name(point), weight: "semibold"), room), b)
}
#let _name-depth(g, point, w) = _depth(_name(point), w - _number-room(_plate(g, point)), weight: "semibold",
  pitch: _pitch)

// ── The course ────────────────────────────────────────────────────────────────────────────────────────────────────

/// The course across the first band from `top`: hands back its bottom and its content. Needs context.
#let _course(course, top, g) = {
  let steps = course.steps
  // A station takes one cell of its step and a fork one for each branch. A fork that ends the course sets its
  // branches side by side; a fork the course goes on from splits it into a path for each branch, one under another.
  let last = steps.last().at("stations", default: (steps.last(),)).last()
  let rejoins(station) = "branches" in station and station != last
  let weight-of(station) = station.at("branches", default: (none,)).len()
  let weights = steps.map(s => calc.max(1, s.at("stations", default: ()).map(weight-of).sum(default: 0)))
  let total = weights.sum()
  let spans = ()
  // A cell of the course is a whole number of modules wide, so every name and note along it begins on the module;
  // what that leaves of the page's width goes to the last step.
  let unit = _whole-down(_width / total)
  let x = _left
  for (i, step) in steps.enumerate() {
    let cells = unit * weights.at(i)
    let w = if i == steps.len() - 1 { _left + _width - x } else { cells }
    spans.push((x: x, w: w, cells: cells))
    x += w
  }
  // The stretches of the course on parallel tracks, counted or named; named tracks take a column for their names
  // before the stretch's first point.
  let stretches = course.at("parallel", default: ()).map(s => {
    let names = if type(s.tracks) == array { s.tracks } else { () }
    (from: s.from, to: s.to, count: if type(s.tracks) == array { s.tracks.len() } else { s.tracks }, names: names,
      room: if names.len() == 0 { 0pt } else { _whole-up(calc.max(..names.map(n => _natural(n, size: "small"))) + 30pt) })
  })
  let room-before(item) = {
    let id = item.at("id", default: none)
    stretches.filter(s => s.from == id).map(s => s.room).sum(default: 0pt)
  }
  // Every point of the course in order: a step without stations is one point, named by its heading; a fork is one
  // point whose branches hang below the course.
  let points = ()
  let members = ()
  for (i, step) in steps.enumerate() {
    let span = spans.at(i)
    let stations = step.at("stations", default: ())
    if stations.len() == 0 {
      let room = room-before(step)
      points.push((x: span.x + room + 8pt, step: i, item: step, named: false, fork: none, rejoin: false,
        cell: span.w - room, tracks: 1))
    } else {
      let cell = _whole-down((span.cells - stations.map(room-before).sum(default: 0pt)) / weights.at(i))
      let at = span.x
      for station in stations {
        at += room-before(station)
        let px = at + 8pt
        let fork = station.at("branches", default: none)
        let rejoin = fork != none and rejoins(station)
        points.push((x: px, step: i, item: station, named: fork == none, fork: fork, rejoin: rejoin, cell: cell,
          tracks: 1))
        if fork != none {
          for (j, b) in fork.enumerate() {
            members.push((x: if rejoin { px } else { px + j * cell }, item: b, tracks: 1))
          }
        }
        at += weight-of(station) * cell
      }
    }
  }
  // A stretch's points run on its tracks, from its first point to its last.
  let index(id) = points.position(p => p.item.at("id", default: none) == id)
  for s in stretches {
    for k in range(index(s.from), index(s.to) + 1) { points.at(k).insert("tracks", s.count) }
  }
  let point-of(id) = points.filter(p => p.item.at("id", default: none) == id).first()
  // A spur leaves a point of the course for a station beside it, which hangs below the notes there.
  // The spurs' row holds nothing else: a spur's name and note run on to the next spur, or to the content's edge.
  let spurs = course.at("spurs", default: ()).map(s => {
    let p = point-of(s.at)
    (s: s, x: p.x, tracks: p.tracks, item: s)
  }).sorted(key: sp => sp.x)
  spurs = spurs.enumerate().map(((k, sp)) => {
    let next = if k + 1 < spurs.len() { spurs.at(k + 1).x } else { _left + _width + 8pt }
    (..sp, cell: next - sp.x)
  })
  let where(id) = (points + members + spurs).filter(p => p.item.at("id", default: none) == id).first()
  // Each line takes the highest channel whose lines its span keeps clear of: above the course, or, for a line with
  // an end at a spur, which hangs below the course, under the spurs.
  let spur-ids = spurs.map(sp => sp.s.at("id", default: none)).filter(id => id != none)
  let lines = course.at("lines", default: ()).map(line => {
    let xs = (where(line.from).x,) + line.to.map(t => where(t).x)
    let under = ((line.from,) + line.to).any(id => id in spur-ids)
    (line: line, low: calc.min(..xs), high: calc.max(..xs), under: under)
  })
  let pack(ls) = {
    let channels = ()
    let placed = ()
    for l in ls {
      let n = 0
      while channels.len() > n and channels.at(n).any(o => not (l.high + 24pt < o.low or o.high + 24pt < l.low)) {
        n += 1
      }
      if channels.len() == n { channels.push(()) }
      channels.at(n).push(l)
      placed.push((..l, channel: n))
    }
    (channels: channels, placed: placed)
  }
  let above = pack(lines.filter(l => not l.under))
  let channels = above.channels
  let placed = above.placed
  let below = pack(lines.filter(l => l.under))
  // A line's label wraps within the span it names; a channel leaves the height of the lines its label takes above
  // the next thing below it.
  let label-w(l) = calc.max(l.high - l.low - 24pt, 120pt)
  let label-depth(l) = _depth(l.line.label, label-w(l), size: "small", pitch: _pitch)
  let channel-depth(ls, n) = {
    let depths = ls.filter(l => l.channel == n).map(label-depth)
    if depths.len() == 0 { 0pt } else { calc.max(..depths) }
  }
  // A spur's words run on to the next spur, or to the first leg of a line under the course that rises past it.
  let legs = below.placed.map(l => ((l.line.from,) + l.line.to).map(id => where(id).x)).flatten()
  spurs = spurs.map(sp => {
    let past = legs.filter(x => x > sp.x + 1pt)
    if past.len() == 0 { sp } else { (..sp, cell: calc.min(sp.cell, calc.min(..past) - sp.x)) }
  })

  // The band's rows, top to bottom: headings and notes, the lines' channels, station names, the course, under it
  // the stations' notes, a fork's branches and the texts of steps without stations, then the texts of steps with
  // stations, then the course's own text.
  let head-b = top + g.head
  let heads-bottom = head-b
  for (i, step) in steps.enumerate() {
    let w = spans.at(i).w - 16pt
    let bottom = head-b + _depth(_name(step), w - _number-room(_plate(g, step)), size: "head", font: serif,
      pitch: g.lead)
    if step.at("note", default: none) != none { bottom += g.note + _deep(step.note, w) }
    heads-bottom = calc.max(heads-bottom, bottom)
  }
  let channel(n) = heads-bottom + 10pt + (n + 1) * g.channel + range(0, n + 1).map(k => channel-depth(placed, k)).sum(default: 0pt)
  let channels-bottom = if channels.len() == 0 { heads-bottom } else { channel(channels.len() - 1) }
  let named = points.filter(p => p.named)
  // A fork that splits the course into paths names its first branch on the course's line, with the stations.
  let splits = points.filter(p => p.rejoin)
  let label-b = channels-bottom + g.label
  let names-depth = named.map(p => _name-depth(g, p.item, p.cell - 16pt))
  let labels-bottom = if names-depth.len() == 0 { channels-bottom } else { label-b + calc.max(..names-depth) }
  let most = calc.max(..points.map(p => p.tracks))
  let half = (most - 1) / 2 * _track
  // A label on a stretch stands on the stations' names' row, between the name at the stretch's start and the ring
  // at its end; where one does not fit there, every label stands over the line, under the names, in room the
  // course makes for them.
  let passes = course.at("passes", default: ()).map(pass => {
    let n = points.position(p => p.item.at("id", default: none) == pass.after)
    let (a, b) = (points.at(n), points.at(n + 1))
    let from = a.x + if a.named { 10pt + _natural(_name(a.item), weight: "semibold") + _number-room(_plate(g, a.item)) + 12pt } else { 12pt }
    let to = b.x - 12pt
    (label: pass.label, a: a.x, b: b.x, from: from, to: to, fits: to - from >= _natural(pass.label, size: "small"))
  })
  let crowded = passes.any(pass => not pass.fits)
  let line-y = labels-bottom + g.line + half + if crowded { 14pt } else { 0pt }
  let under-b = line-y + half + g.under
  // The measure of the text under a point: its cell less the room beside its ring, and before a fork two modules
  // less, so that a line that fills it ends clear of the bar that splits the course and of the first branch's ring,
  // which hangs on this row.
  let under-w(p) = {
    let n = points.position(q => q.x == p.x)
    p.cell - 16pt - if n + 1 < points.len() and points.at(n + 1).fork != none { 16pt } else { 0pt }
  }
  // A fork's branches side by side under the course, each in a cell of its own as a station is: a ring on a bar that
  // leaves the course, the branch's name under the bar beside its ring and its note under the name.
  let rows-of(p) = {
    let y = under-b
    p.fork.enumerate().map(((j, b)) => {
      let x = p.x + j * p.cell
      let w = p.cell - 16pt
      let name-depth = _name-depth(g, b, w)
      let note = b.at("note", default: none)
      let note-b = y + name-depth + _pitch
      let bottom = if note == none { y + name-depth } else { note-b + _deep(note, w) }
      (b: b, x: x, y: y, w: w, note-b: note-b, bottom: bottom)
    })
  }
  let forks = points.filter(p => p.fork != none and not p.rejoin).map(p => (p: p, rows: rows-of(p)))
  // A fork the course goes on from: a path for each branch, one under another from the course's line, split from a
  // bar before the fork and joined to one before the next point. On its path a branch's ring, its name beside the
  // ring and its note under the name, across the fork's cells.
  let paths-of(p) = {
    let w = p.cell * p.fork.len() - 40pt
    let rows = ()
    let y = line-y
    for b in p.fork {
      let name-b = y + 4pt
      let name-depth = _name-depth(g, b, w)
      let note = b.at("note", default: none)
      let note-b = name-b + name-depth + _pitch
      let bottom = if note == none { name-b + name-depth } else { note-b + _deep(note, w) }
      rows.push((b: b, y: y, name-b: name-b, note-b: note-b, w: w, bottom: bottom, name-w: calc.min(w,
        _natural(_name(b), weight: "semibold") + _number-room(_plate(g, b)))))
      y = bottom + _pitch
    }
    rows
  }
  let next-x(p) = points.at(points.position(q => q.x == p.x) + 1).x
  let paths = splits.map(p => (p: p, rows: paths-of(p), join: next-x(p) - 10pt))
  let path-y(id) = paths.map(f => f.rows.filter(row => row.b.at("id", default: none) == id)).flatten().map(row => row.y)
  let unders = points.filter(p => p.named and p.item.at("note", default: none) != none).map(p =>
    under-b + _deep(p.item.note, under-w(p))
  ) + steps.enumerate().filter(((i, s)) => s.at("stations", default: ()).len() == 0 and s.at("text", default: none) != none).map(((i, s)) =>
    under-b + _deep(s.text, under-w(points.filter(p => p.step == i).first()))
  ) + forks.map(f => calc.max(..f.rows.map(row => row.bottom))) + paths.map(f => f.rows.last().bottom)
  let unders-bottom = if unders.len() == 0 { line-y + half + 6pt } else { calc.max(..unders) }
  let texts = steps.enumerate().filter(((i, s)) => s.at("stations", default: ()).len() > 0 and s.at("text", default: none) != none)
  let spur-b = unders-bottom + g.text
  let spurs-bottom = if spurs.len() == 0 { unders-bottom } else {
    calc.max(..spurs.map(sp => {
      let name-depth = _name-depth(g, sp.s, sp.cell - 16pt)
      let note = sp.s.at("note", default: none)
      spur-b + name-depth + if note == none { 0pt } else { _pitch + _deep(note, sp.cell - 16pt) }
    }))
  }
  // The lines under the course: each channel under the spurs, its sentence under its line, clear of the legs that
  // rise from it.
  let under-channel(n) = spurs-bottom + 14pt + range(0, n).map(k => g.channel + 6pt + channel-depth(below.placed, k)).sum(default: 0pt)
  let unders-lines-bottom = if below.channels.len() == 0 { spurs-bottom } else {
    under-channel(below.channels.len() - 1) + 16pt + channel-depth(below.placed, below.channels.len() - 1)
  }
  let text-b = unders-lines-bottom + g.text
  let texts-bottom = if texts.len() == 0 { unders-lines-bottom } else {
    text-b + calc.max(..texts.map(((i, s)) => _deep(s.text, spans.at(i).w - 16pt)))
  }
  let said = course.at("text", default: none)
  let said-w = (_width - _gutter) / 2
  let said-b = texts-bottom + g.text
  let bottom = if said == none { texts-bottom } else { said-b + _deep(said, said-w) }

  let body = {
    // Headings and their notes.
    for (i, step) in steps.enumerate() {
      let span = spans.at(i)
      let number = _plate(g, step)
      let head-w = span.w - 16pt - _number-room(number)
      tx(span.x, head-b, _name(step), size: "head", font: serif, w: head-w, pitch: g.lead)
      _numbered(number, span.x + calc.min(_natural(_name(step), size: "head", font: serif), head-w), head-b)
      if step.at("note", default: none) != none {
        let depth = _depth(_name(step), head-w, size: "head", font: serif, pitch: g.lead)
        _set(span.x, head-b + depth + g.note, step.note, fill: soft, w: span.w - 16pt)
      }
    }
    // The course: one line, which a stretch on parallel tracks splits into thinner tracks and joins again; named
    // tracks carry their names where they begin.
    // The course's line runs between its points, except across a fork the course goes on from, whose paths carry it.
    let gaps = paths.map(f => (f.p.x - 14pt, f.join))
    let run(a, b) = {
      let at = a
      for (low, high) in gaps.sorted(key: g => g.at(0)) {
        if high <= at or low >= b { continue }
        if low > at { _seg((at, line-y), (low, line-y), w: _line.course, c: green) }
        at = calc.max(at, high)
      }
      if b > at { _seg((at, line-y), (b, line-y), w: _line.course, c: green) }
    }
    let cursor = points.first().x
    for s in stretches.sorted(key: s => index(s.from)) {
      let own = points.slice(index(s.from), index(s.to) + 1)
      let from = if s.names.len() > 0 { own.first().x - 8pt - s.room + 4pt } else { own.first().x - 16pt }
      let to = own.last().x + 16pt
      if from > cursor { run(cursor, from) }
      for k in range(s.count) {
        let offset = (k - (s.count - 1) / 2) * _track
        _seg((from, line-y), (from + 12pt, line-y + offset), (to - 12pt, line-y + offset), (to, line-y),
          w: _line.track, c: green)
        if s.names.len() > 0 { tx(from + 18pt, line-y + offset - 5pt, s.names.at(k), size: "small", fill: mid) }
      }
      cursor = to
    }
    if points.last().x > cursor { run(cursor, points.last().x) }
    // A ring at every station, on every track; the course's two ends larger. A fork has no ring of its own.
    for (n, p) in points.enumerate() {
      if p.fork != none { continue }
      let r = if n == 0 or n == points.len() - 1 { 7pt } else { 5pt }
      for k in range(p.tracks) {
        let offset = (k - (p.tracks - 1) / 2) * _track
        _ring(p.x, line-y + offset, r: r)
      }
    }
    // A fork the course goes on from: a bar down from the course before it, a path to each branch's ring, its name
    // beside the ring and its note under the name, and from each path's end a bar back up to the course.
    for f in paths {
      let p = f.p
      let split = p.x - 14pt
      let low = f.rows.last().y
      _seg((split, line-y), (split, low), w: _line.track, c: green)
      _seg((f.join, line-y), (f.join, low), w: _line.track, c: green)
      for row in f.rows {
        _seg((split, row.y), (p.x - 4pt, row.y), w: _line.track, c: green)
        // The path goes on from after the branch's name to the bar that joins the course.
        _seg((p.x + 8pt + row.name-w + 10pt, row.y), (f.join, row.y), w: _line.track, c: green)
        _ring(p.x, row.y, r: 4pt, w: _line.smallRing)
        _named(g, row.b, p.x + 8pt, row.name-b, row.w)
        if row.b.at("note", default: none) != none { _set(p.x + 8pt, row.note-b, row.b.note, fill: soft, w: row.w) }
      }
    }
    // A fork ends the course: from its point the course's line runs on thinner, level with its lowest track, over
    // the branches, and each branch hangs from it on a stem of its own, its ring beside its name. Rings on the line
    // itself would read as stations in turn, which a fork's branches are not.
    for f in forks {
      let p = f.p
      let bar = line-y + (p.tracks - 1) / 2 * _track
      let ring-y = f.rows.first().y - 4pt
      _seg((p.x, bar), (f.rows.last().x, bar), w: _line.stem, c: green)
      for row in f.rows {
        _seg((row.x, bar), (row.x, ring-y - 4pt), w: _line.stem, c: green)
        _ring(row.x, ring-y, r: 4pt, w: _line.smallRing)
        _named(g, row.b, row.x + 8pt, row.y, row.w)
        if row.b.at("note", default: none) != none {
          _set(row.x + 8pt, row.note-b, row.b.note, fill: soft, w: row.w)
        }
      }
    }
    // A spur: a line down from the course to a smaller ring, its name beside the ring and its note under the name.
    for sp in spurs {
      let ring-y = spur-b - 4pt
      // From under the ring of the point it leaves, the course's ends' rings being the larger.
      let n = points.position(p => p.item.at("id", default: none) == sp.s.at)
      let r = if n == 0 or n == points.len() - 1 { 7pt } else { 5pt }
      _seg((sp.x, line-y + (sp.tracks - 1) / 2 * _track + r), (sp.x, ring-y - 4pt), w: _line.spur, c: green)
      _ring(sp.x, ring-y, r: 4pt, w: _line.smallRing)
      _named(g, sp.s, sp.x + 8pt, spur-b, sp.cell - 16pt)
      if sp.s.at("note", default: none) != none {
        let depth = _name-depth(g, sp.s, sp.cell - 16pt)
        _set(sp.x + 8pt, spur-b + depth + _pitch, sp.s.note, fill: soft, w: sp.cell - 16pt)
      }
    }
    // Station names above the course and notes below it, beside the ring.
    for p in named {
      _named(g, p.item, p.x + 8pt, label-b, p.cell - 16pt)
      if p.item.at("note", default: none) != none {
        _set(p.x + 8pt, under-b, p.item.note, fill: soft, w: under-w(p))
      }
    }
    // The lines between points, each in its channel above the station names.
    for l in placed {
      let y = channel(l.channel)
      let source = where(l.line.from)
      let rise(p) = line-y - (p.tracks - 1) / 2 * _track - 9pt
      _seg((source.x, rise(source)), (source.x, y), w: _line.line, c: mid)
      _seg((l.low, y), (l.high, y), w: _line.line, c: mid)
      for t in l.line.to.map(where) {
        _seg((t.x, y), (t.x, rise(t) - 4pt), w: _line.line, c: mid)
        _down(t.x, rise(t), c: mid)
      }
      txc((l.low + l.high) / 2, y - 7pt - label-depth(l), label-w(l), l.line.label, size: "small", fill: mid)
    }
    // A label on a stretch of the course, centred over it.
    for pass in passes {
      if crowded {
        txc((pass.a + pass.b) / 2, line-y - half - 7pt, calc.max(pass.b - pass.a - 24pt, 60pt), pass.label,
          size: "small", fill: mid)
      } else { txc((pass.from + pass.to) / 2, label-b, pass.to - pass.from, pass.label, size: "small", fill: mid) }
    }
    // The lines under the course: up from each end to its ring, from below; an arrowhead at each end it reaches.
    for l in below.placed {
      let y = under-channel(l.channel)
      let bottom-of(id) = {
        let e = where(id)
        if id in spur-ids { spur-b } else if path-y(id).len() > 0 { path-y(id).first() + 4pt } else if e in members {
          under-b
        } else {
          let n = points.position(p => p.item.at("id", default: none) == id)
          line-y + (e.tracks - 1) / 2 * _track + if n == 0 or n == points.len() - 1 { 7pt } else { 5pt }
        }
      }
      let source = where(l.line.from)
      _seg((source.x, bottom-of(l.line.from)), (source.x, y), w: _line.line, c: mid)
      _seg((l.low, y), (l.high, y), w: _line.line, c: mid)
      for id in l.line.to {
        let t = where(id)
        _seg((t.x, y), (t.x, bottom-of(id) + 4pt), w: _line.line, c: mid)
        _up(t.x, bottom-of(id), c: mid)
      }
      txc((l.low + l.high) / 2, y + 13pt, label-w(l), l.line.label, size: "small", fill: mid)
    }
    // The texts of steps: under the course beside its ring for a step without stations, below the notes otherwise.
    for (i, step) in steps.enumerate() {
      if step.at("text", default: none) == none { continue }
      // A step without stations is a point: its text stands beside its ring, as a station's note does.
      if step.at("stations", default: ()).len() == 0 {
        let p = points.filter(p => p.step == i).first()
        _set(p.x + 8pt, under-b, step.text, w: under-w(p))
      } else { _set(spans.at(i).x, text-b, step.text, w: spans.at(i).w - 16pt) }
    }
    // The course's own text, under all of it.
    if said != none { _set(_left, said-b, said, w: said-w) }
  }
  (bottom: bottom, body: body)
}

// ── The blocks ────────────────────────────────────────────────────────────────────────────────────────────────────

/// A block's heading and the baseline its content starts below. Needs context.
#let _titled(g, title, x, w, top, number: none) = {
  let room = w - _number-room(number)
  let depth = _depth(title, room, size: "head", font: serif, pitch: g.lead)
  (start: top + g.lead + depth, body: tx(x, top + g.lead, title, size: "head", font: serif, w: room, pitch: g.lead)
    + _numbered(number, x + calc.min(_natural(title, size: "head", font: serif), room), top + g.lead))
}

/// A further course in a block of width w: its title, stations along one line, the labelled step, the outcome that
/// leaves a station, and its text. Needs context.
#let _further(c, x, w, top, g) = {
  let head = _titled(g, c.title, x, w, top, number: _plate(g, c))
  let start = head.start
  let note-depth = if c.at("note", default: none) == none { 0pt } else { g.note + _deep(c.note, w) }
  let stations = c.stations
  let cell = _whole-down(w / stations.len())
  let px(k) = x + 8pt + k * cell
  let label-b = start + note-depth + g.label + _pitch / 2
  let labels-bottom = label-b + calc.max(..stations.map(s => _name-depth(g, s, cell - 16pt)))
  let passing = c.at("pass", default: none)
  let line-y = labels-bottom + g.line + if passing == none { 0pt } else { _pitch }
  let noted = stations.filter(s => s.at("note", default: none) != none)
  let note-b = line-y + g.under
  let notes-bottom = if noted.len() == 0 { line-y + _pitch / 2 } else {
    note-b + calc.max(..noted.map(s => _deep(s.note, cell - 16pt)))
  }
  let aside = c.at("aside", default: none)
  let index(id) = stations.position(s => s.at("id", default: none) == id)
  let aside-y = notes-bottom + g.lead - 4pt
  let aside-x = if aside == none { 0pt } else { px(index(aside.from)) }
  let aside-bottom = if aside == none { notes-bottom } else {
    aside-y + _deep(aside.label, x + w - aside-x - 40pt)
  }
  let text-b = aside-bottom + g.text
  let bottom = if c.at("text", default: none) == none { aside-bottom } else { text-b + _deep(c.text, w) }
  let body = {
    head.body
    if c.at("note", default: none) != none { _set(x, start + g.note, c.note, fill: soft, w: w) }
    _seg((px(0), line-y), (px(stations.len() - 1), line-y), w: _line.furtherCourse, c: green)
    for (k, s) in stations.enumerate() {
      _ring(px(k), line-y, r: if k == 0 or k == stations.len() - 1 { 7pt } else { 5pt })
      _named(g, s, px(k) + 8pt, label-b, cell - 16pt)
      if s.at("note", default: none) != none { _set(px(k) + 8pt, note-b, s.note, fill: soft, w: cell - 16pt) }
    }
    if passing != none {
      let k = index(passing.after)
      let (a, b) = (px(k), px(calc.min(k + 1, stations.len() - 1)))
      txc((a + b) / 2, line-y - 6pt, calc.max(b - a - 24pt, 60pt), passing.label, size: "small", fill: green)
    }
    if aside != none {
      _seg((aside-x, line-y + 8pt), (aside-x, aside-y), (aside-x + 22pt, aside-y), w: _line.aside, c: ochre,
        dash: (4pt, 3pt))
      _ring(aside-x + 26pt, aside-y, r: 4pt, w: _line.smallRing, c: ochre)
      _set(aside-x + 40pt, aside-y + 4pt, aside.label, fill: ochre, w: x + w - aside-x - 40pt)
    }
    if c.at("text", default: none) != none { _set(x, text-b, c.text, w: w) }
  }
  (bottom: bottom, body: body)
}

/// A headed list of terms and texts: the terms in a column as wide as the widest, up to two fifths of the block.
/// Needs context.
#let _list(f, x, w, top, g) = {
  let head = _titled(g, f.title, x, w, top, number: _plate(g, f))
  let width(t) = _natural(t, size: "text", weight: "semibold")
  // A long list of short items stands in two columns, down the first and then the second, where every item is one
  // line in half the width; otherwise in one.
  let half = _whole-down((w - _gutter / 2) / 2)
  let term-of(w) = calc.min(_whole-up(calc.max(..f.items.map(((t, _)) => width(t))) + 16pt), _whole-down(w * 0.4))
  let short = f.items.len() >= _list-columns and f.items.all(((t, v)) =>
    width(t) + 16pt <= term-of(half) and _natural(v, size: "text") <= half - term-of(half))
  let columns = if short { 2 } else { 1 }
  let cw = if short { half } else { w }
  let term = term-of(cw)
  let per = calc.ceil(f.items.len() / columns)
  let body = (head.body,)
  let bottom = head.start
  for c in range(columns) {
    let cx = x + c * (cw + _gutter / 2)
    let y = head.start + g.first
    for (t, v) in f.items.slice(c * per, calc.min((c + 1) * per, f.items.len())) {
      body.push(_set(cx, y, t, weight: "semibold", w: term))
      body.push(_set(cx + term, y, v, w: cw - term))
      y += calc.max(_deep(t, term, weight: "semibold"), _deep(v, cw - term)) + _pitch + g.item
    }
    bottom = calc.max(bottom, y - _pitch - g.item)
  }
  (bottom: bottom, body: body.join())
}

/// A table: its column titles over a rule, then its rows, each cell wrapped in its column. Needs context.
#let _table(f, x, w, top, g) = {
  let head = _titled(g, f.title, x, w, top, number: _plate(g, f))
  let column = _whole-down(w / f.columns.len())
  let titles-b = head.start + g.first
  let rule-y = titles-b + calc.max(..f.columns.map(c => _deep(c, column - 16pt, weight: "semibold"))) + _pitch / 2
  let y = rule-y + _pitch
  let body = (head.body,)
  for (j, c) in f.columns.enumerate() {
    body.push(_set(x + j * column, titles-b, c, weight: "semibold", fill: soft, w: column - 16pt))
  }
  body.push(_hrule(rule-y, x0: x, x1: x + w))
  for row in f.rows {
    for (j, cell) in row.enumerate() { body.push(_set(x + j * column, y, cell, w: column - 16pt)) }
    y += calc.max(..row.map(cell => _deep(cell, column - 16pt))) + _pitch + g.item
  }
  (bottom: y - _pitch - g.item, body: body.join())
}

/// A group of headed lists side by side under one title, each term over its text. Needs context.
#let _group(f, x, w, top, g) = {
  let head = _titled(g, f.title, x, w, top, number: _plate(g, f))
  let n = f.lists.len()
  let column = _whole-down((w - (n - 1) * 24pt) / n)
  let bottom = head.start
  let body = (head.body,)
  for (j, list) in f.lists.enumerate() {
    let cx = x + j * (column + 24pt)
    let y = head.start + g.first
    body.push(_set(cx, y, list.title, weight: "semibold", fill: soft, w: column))
    y += _deep(list.title, column, weight: "semibold") + _pitch / 2
    body.push(_hrule(y, x0: cx, x1: cx + column))
    y += _pitch
    for (t, v) in list.items {
      body.push(_set(cx, y, t, weight: "semibold", w: column))
      y += _deep(t, column, weight: "semibold") + _pitch
      body.push(_set(cx, y, v, fill: soft, w: column))
      y += _deep(v, column) + _pitch + g.item
    }
    bottom = calc.max(bottom, y - _pitch - g.item)
  }
  (bottom: bottom, body: body.join())
}

/// The kind of a block, by what it holds.
#let _kind(b) = if "stations" in b { "course" } else if "items" in b { "list" } else if "columns" in b { "table" } else if "lists" in b { "group" } else { "text" }

/// A block of the rows below the course, by its kind, with the text that belongs to a fact under it.
#let _block(b, x, w, top, g) = {
  let kind = _kind(b)
  if kind == "text" {
    // A headed text: its heading and its words.
    let head = _titled(g, b.title, x, w, top, number: _plate(g, b))
    let y = head.start + g.first
    return (bottom: y + _deep(b.text, w), body: head.body + _set(x, y, b.text, w: w))
  }
  let made = if kind == "course" { _further(b, x, w, top, g) } else if kind == "list" { _list(b, x, w, top, g) } else if kind == "table" { _table(b, x, w, top, g) } else { _group(b, x, w, top, g) }
  let said = if kind == "course" { none } else { b.at("text", default: none) }
  if said == none { return made }
  let y = made.bottom + g.text
  (bottom: y + _deep(said, w), body: made.body + _set(x, y, said, fill: soft, w: w))
}

/// The blocks below the course in cells, in the order stated: headed texts stated one after another share a cell,
/// one under another, as a column of short paragraphs; every other block has a cell of its own.
#let _cells(blocks) = {
  let cells = ()
  for b in blocks {
    if _kind(b) == "text" and cells.len() > 0 and _kind(cells.at(-1).first()) == "text" { cells.at(-1).push(b) }
    else { cells.push((b,)) }
  }
  cells
}

/// The width of a cell in a row of `n`: a third in a row of three, a half otherwise.
#let _cell-width(n) = { let k = if n == 3 { 3 } else { 2 }; (_width - (k - 1) * _cell-gutter(k)) / k }

/// A cell set from `top`: its blocks one under another; its bottom, its body and the first block that reaches below
/// the foot, or none. Needs context.
#let _cell(cell, x, w, top, g) = {
  let at = top
  let bottom = top
  let parts = ()
  let over = none
  for b in cell {
    let made = _block(b, x, w, at, g)
    if over == none and made.bottom > _limit { over = (title: b.title, bottom: made.bottom) }
    parts.push(made.body)
    at = made.bottom + g.text
    bottom = made.bottom
  }
  (bottom: bottom, body: parts.join(), over: over)
}

/// The cells in rows, in the order stated. A course, a table or a group takes a half, beside the cell after it. A
/// run of lists and headed texts is set in rows of three thirds or two halves, a lone one in a half, split where the
/// rows take the least height in all, measured; of splits that take the same, the one with rows of three first.
/// Needs context.
#let _rows(cells, g) = {
  let narrow(cell) = _kind(cell.first()) in ("list", "text")
  let tall(row) = calc.max(..row.map(cell => _cell(cell, 0pt, _cell-width(row.len()), 0pt, g).bottom)) + g.row
  // best.at(k): the least height of the cells from k on, and their rows. Every cell may stand in a half beside any
  // other; three stand in thirds only when all three are narrow. Of two splits equal in height the one with the
  // wider row first is kept (three before two before one).
  let n = cells.len()
  let best = range(n + 1).map(_ => none)
  best.at(n) = (height: 0pt, rows: ())
  for k in range(n - 1, -1, step: -1) {
    let sizes = if narrow(cells.at(k)) and k + 2 < n and narrow(cells.at(k + 1)) and narrow(cells.at(k + 2)) {
      (3, 2, 1)
    } else { (2, 1) }
    for size in sizes {
      if k + size > n or best.at(k + size) == none { continue }
      let row = cells.slice(k, k + size)
      let height = tall(row) + best.at(k + size).height
      if best.at(k) == none or height < best.at(k).height - 0.5pt {
        best.at(k) = (height: height, rows: (row,) + best.at(k + size).rows)
      }
    }
  }
  best.at(0).rows
}

/// The page below the masthead at one spacing: its content, the first block that reaches below the foot with how
/// far, or none, where its last row ends, and how many rows follow the course. Needs context.
#let _page(s, g, top: 112pt) = {
  let course = _course(s.course, top, g)
  let parts = (course.body,)
  let over = if course.bottom > _limit { (title: "the course", bottom: course.bottom) } else { none }
  let top = course.bottom + g.row
  let rows = _rows(_cells(s.at("blocks", default: ())), g)
  for row in rows {
    let w = _cell-width(row.len())
    parts.push(_hrule(top))
    let bottom = top
    for (j, cell) in row.enumerate() {
      let made = _cell(cell, _left + j * (w + _cell-gutter(row.len())), w, top + 8pt, g)
      if over == none and made.over != none { over = made.over }
      parts.push(made.body)
      bottom = calc.max(bottom, made.bottom)
    }
    top = bottom + g.row
  }
  (body: parts.join(), over: over, bottom: top - g.row, rows: rows.len())
}

// ── The page ──────────────────────────────────────────────────────────────────────────────────────────────────────

/// The overview drawn from a model's statement; `written-from` is the masthead's note of the files the build read,
/// and `plates` each view's plate number by the view's id, set where a step or a block names the view.
#let drawn(s, written-from: none, plates: (:)) = context {
  let name = _model.title
  masthead(name, s.claim, s.lead, read-from: written-from,
    claim-x: _left + _natural(name, size: "head", weight: "semibold") + 36pt)
  // The body begins under the masthead as it stands: under a sheet's frame the header has moved down by its drop,
  // and a lead that wraps takes a line more, so the course keeps its air below the lead in every style.
  let lead-extra = calc.max(0pt, _depth(s.lead, _lead-measure, pitch: _pitch, spread: true) - _pitch)
  // A style whose masthead stacks its claim and lead on their own lines states where its body starts (`masthead`).
  let stacked = if _terminal-look == none { none } else { _terminal-look.at("masthead", default: none) }
  let top = if stacked == none { _e.bodyTop * 1pt + _frame-drop(s.claim) + lead-extra } else { stacked.bodyTop * 1pt }
  let tries = _spacing.map(g => _page(s, g + (plates: plates), top: top))
  let fit = tries.position(t => t.over == none)
  if fit == none {
    let over = tries.last().over
    panic("overview_too_tall: " + over.title + " reaches " + str(int(calc.round(over.bottom.pt())))
      + " pt, below " + str(int(_limit.pt())) + " pt above the foot")
  }
  // Every page is full: the height the rows leave is shared between them, so the last row ends at the foot.
  let (g, tried) = (_spacing.at(fit) + (plates: plates), tries.at(fit))
  if tried.rows == 0 { tried.body } else { _page(s, g + (row: g.row + (_limit - tried.bottom) / tried.rows), top: top).body }
  // A sheet's foot is its title block alone, as on every other front page: the edition's foot line would run
  // through the zone frame's bottom band.
  if _foot-look != "sheet" { imprint("") }
}
