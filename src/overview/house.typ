// Architecture Publisher house class for overview pages.
//
// The drawing of an overview (`drawn.typ`) imports this file, applies `overview`, and sets its page with the
// primitives below on one page of the size the house tokens state. Every text primitive records its box as `<archpub-box>` metadata so that the publisher can
// check the typeset page; sizes and colours come only from the house tokens, `house.json`, staged beside this class.

// The names this class shares with the publisher, and the house tokens, which the poster engine reads too.
#let _shared = json("shared.json")
#let _house = json(_shared.files.tokens)
#let paper = rgb(_house.palette.paper)
#let ink = rgb(_house.palette.ink)
#let green = rgb(_house.palette.green)
#let mid = rgb(_house.palette.mid)
#let soft = rgb(_house.palette.soft)
#let rule = rgb(_house.palette.rule)
#let ochre = rgb(_house.palette.ochre)

#let sans = (_house.faces.sans, _house.faces.han)
#let serif = (_house.faces.serif, _house.faces.han)
#let display = (_house.faces.display, _house.faces.han)
// A drawing set sets its marks, the frame's divisions, its labels and its fields in a fixed-pitch face, as a drafting
// office letters a sheet; a style that names no such face sets them in its sans.
#let mono = (_house.faces.at("mono", default: _house.faces.sans), _house.faces.han)
// The edition's style (src/house.json `styles`), as the engine staged it: its page and its figure's look, or none for
// the house's own.
#let _look = _house.at("style", default: none)
#let _page-look = if _look == none { none } else { _look.at("page", default: none) }
#let _mark-look = if _look == none or _look.at("figure", default: none) == none { "disc" } else {
  _look.figure.at("mark", default: "disc")
}
#let _foot-look = if _page-look == none or _page-look.at("foot", default: none) == none { "title-block" } else { _page-look.foot }
// A page drawn as a sheet (`foot: "sheet"`) states its own body and its sheet's lines, in points from the page's top
// edge and left edge: the figure fills the body, the view's caption and question stand under it, and the sheet's three
// cells, its notes, its schedule of parts and its drawing block, close the page.
#let _sheet-look = if _foot-look == "sheet" { _page-look.sheet } else { none }
// A page drawn as the Swiss style (`foot: "swiss"`) is a grid poster whose measures its page states (`page.swiss`).
#let _swiss-look = if _foot-look == "swiss" { _page-look.swiss } else { none }
// A page drawn as the notebook style (`foot: "notebook"`) is dot-grid paper whose measures its page states (`page.notebook`).
#let _notebook-look = if _foot-look == "notebook" { _page-look.notebook } else { none }
// A page drawn as the terminal style (`foot: "terminal"`) is a dark console whose measures its page states (`page.terminal`).
#let _terminal-look = if _foot-look == "terminal" { _page-look.terminal } else { none }
// A style whose quiet text is italic sets a plate's question so, in the serif its title is set in.
#let _quiet-look = _look != none and _look.at("figure", default: none) != none and _look.figure.at("italic", default: false)
// A style that sets its titles in a heavier weight names it in its page (`titleWeight`, 600 or more): its claim,
// its plates' titles and its cover's title take the semibold; a style that names none sets them regular.
#let _title-weight = if _page-look != none and _page-look.at("titleWeight", default: 400) >= 600 { "semibold" } else { "regular" }
// A style that keeps its accent for what the work does not vouch for (`unverified`) counts in its foot what its
// pages draw that the pin cannot verify, in the accent when there is any.
#let _counts-unverified = _page-look != none and _page-look.at("unverified", default: false)
#let unverified = rgb(_house.palette.at("unverified", default: _house.palette.ochre))

// The tokens' measures in points: the four type sizes of the house style; the pitch and the leading of text; the
// baselines of a page's head; a view summary's size and pitch on its plate; and the weights of a rule (across the
// page, over a list's half, between the contents' rows), a hair rule (between an index's lines), a station's ring, on
// the course or on a track, the rule over the cover's title, the rule under a fact of the colophon's slip, and of the
// overview's marks: a line from one point of the course to others, the course, a track of a parallel stretch or a
// fork's path, the smaller ring of a branch, a spur or an aside, the bar and the stems of a fork that ends the course,
// a spur, a further course and an aside.
#let _points(group) = group.pairs().map(((name, value)) => (name, value * 1pt)).to-dict()
#let (sizes, _text, _baseline, _view-summary, _line) = ("sizes", "text", "baselines", "summary", "weights").map(group => _points(_house.at(group)))
// A style whose face sets wider than the house's may state the pitch the overview's lines stand at
// (`styles.<name>.page.overview.pitch`, in points); every other style keeps the house's.
#let _overview-pitch = if _page-look != none and _page-look.at("overview", default: none) != none and _page-look.overview.at("pitch", default: none) != none { _page-look.overview.pitch * 1pt } else { _text.pitch }
#let page-width = _house.page.width * 1pt
#let page-height = _house.page.height * 1pt
#let margin = _house.page.margin * 1pt
// The frame's lines down a page that its size moves: the body's bottom, the key's baseline, the rule over the foot and
// the foot's baseline, each at the distance above the page's bottom edge that the plates state.
#let _frame = (
  body-bottom: page-height - _house.plates.fromBottom.body * 1pt,
  key: page-height - _house.plates.fromBottom.key * 1pt,
  rule: page-height - _house.plates.fromBottom.rule * 1pt,
  foot: page-height - _house.plates.fromBottom.foot * 1pt,
)

#let _model = json(_shared.files.model)
#let _inputs = sys.inputs

/// The size token's length; anything else stops the page.
#let _size(token) = {
  if type(token) != str or token not in sizes {
    panic("overview_style_refused: size " + repr(token) + " is not one of " + sizes.keys().join(", "))
  }
  sizes.at(token)
}

/// The label the model gives a component; an id the model lacks stops the page.
#let label-of(id) = {
  let found = _model.components.filter(c => c.id == id)
  if found.len() == 0 { panic("overview_reference_unknown: " + id) }
  found.first().label
}

/// The plain text of content, for naming a box in a refusal.
#let _plain(it) = {
  if type(it) == str { it }
  else if type(it) == content and it.has("text") { it.text }
  else if type(it) == content and it.has("children") { it.children.map(_plain).join() }
  else if type(it) == content and it.has("body") { _plain(it.body) }
  else if type(it) == content and it.func() == [ ].func() { " " }
  else { "" }
}

/// Record a text box: x and top, width and height in points, and its first baseline, as the publisher reads them
/// back.
#let _record(x, top, w, h, body, size, b) = [#metadata((x: x.pt(), y: top.pt(), w: w.pt(), h: h.pt(), size: size.pt(), b: b.pt(), text: _plain(body))) #label(_shared.labels.box)]

/// How far the glyphs of body rise above and fall below the baseline.
#let _extent(style, body) = (
  measure(text(..style, top-edge: "bounds", bottom-edge: "baseline", body)).height,
  measure(text(..style, top-edge: "baseline", bottom-edge: "bounds", body)).height,
)

#let _style(size, font, weight, fill, style) = (
  font: font,
  size: size,
  weight: weight,
  fill: fill,
  style: style,
  stretch: 100%,
)

/// The limits a line of words separated by spaces is justified within: its spaces set from four fifths to five
/// quarters of their width and its letters tracked by a few hundredths of an em at most, as careful setting does.
#let _limits = (spacing: (min: 80% + 0pt, max: 125% + 0pt), tracking: (min: -0.012em, max: 0.025em))

/// The page's module across. Every text begins at the left margin plus a whole number of modules, and a text set
/// to a measure ends at one, so two edges are one edge or stand a module apart, never almost in line. A width the
/// page derives is taken down to the module, an indent up to it.
#let _module = 8pt

/// The lines of a text within a width, set line by line: the measure they are set to, and each line's text, whether
/// it is spread to that measure, the rows it takes and how far it opens at each place when spread, in ems. The
/// publisher states where the text may break and how many places each of its atoms opens (`breaks.json`, from the
/// rules a part's details break by): between the characters of a script written without spaces, and at the spaces
/// between words. The text takes the fewest lines that hold it.
///
/// A running text keeps the width as its measure: on its lines, first the breaks that leave no line before the
/// last to a single character, then those that open the loosest line least, so a line broken early before a word
/// that does not fit is closed by the lines around it. Every line but the last is spread when it opens no more
/// than the bound at each place; one that would open more, or has no place to open, stays as it is set.
///
/// A note without spaces in a narrow column (`own`, its bound) keeps those breaks, and its measure is its own
/// longest line, the last included: a shorter line is spread to it within the bound, and stays as set otherwise.
/// Spread to the column's edge, a line of six characters before a word that does not fit stands visibly opened.
///
/// A caption (`fit`) is a block of its own width: on its lines, the breaks whose widest line is narrowest, so its
/// lines are of nearly one length, none before the last one word alone where another setting has none. Its measure
/// is its widest line. Where every other line but the last reaches it within the limits of a justified line, the
/// caption is justified to it; where one would open further, a few long words cannot be justified without gaps,
/// and the caption stays as set, its even lines flush left.
///
/// No line is left to one character alone. A word wider than the width stands on rows of its own, broken by Typst
/// where its script allows. Needs context.
#let _filled(atoms, opening, w, style, pitch, fit: false, own: none) = {
  let joined(line) = line.enumerate().map(((i, a)) => if i == 0 { a.text } else { a.gap + a.text }).join()
  let set-text(line) = text(..style, top-edge: "baseline", bottom-edge: "baseline", joined(line))
  let width(line) = measure(set-text(line)).width
  let places-of(line) = line.enumerate().map(((k, a)) => a.places + if k > 0 and a.gap != "" { 1 } else { 0 }).sum() - if line.last().last { 1 } else { 0 }
  // How far a line opens at each place when it is spread to a measure, in ems, as it is set: a hundred with no
  // place to open, none when it is wider than the measure.
  let opens-in(line, m) = {
    let slack = m - width(line)
    let places = places-of(line)
    if slack < 0pt { none } else if places <= 0 { 100.0 } else { slack / (places * style.size) }
  }
  let n = atoms.len()
  // The fewest lines: each filled in turn with what fits, by the width Typst sets the line in.
  let lines = ()
  let current = ()
  for atom in atoms {
    if current.len() == 0 or width(current + (atom,)) <= w { current.push(atom) } else {
      lines.push(current)
      current = (atom,)
    }
  }
  if current.len() > 0 { lines.push(current) }
  // An orphan: a last line of one character takes the atom before it down with it.
  if lines.len() > 1 and lines.last().len() == 1 and lines.last().first().orphan and lines.at(-2).len() > 2 {
    lines.last().insert(0, lines.at(-2).pop())
  }
  let k = lines.len()
  // The measure the lines are set to, and whether a caption is justified to it.
  let set-to = w
  let justified = not fit
  // On that many lines, other breaks. They are chosen by the sums of the atoms' own widths; the lines are then
  // measured as set, and taken only when they hold as set.
  if k > 1 and n > k {
    // An atom's width where it stands on a line: alone, first, within or last. A full-width mark is set in half
    // its width where it ends a line and in its whole width within one, and Typst opens a quarter of an em between
    // a Han character and a Latin letter that meet. So each place is measured with what stands beside the atom
    // there: before it, its space after a character, or a character of the script the atom before ends in; after
    // it, a Han character where it ends in one or in a mark.
    let wide(body) = measure(text(..style, body)).width
    let before = atoms.enumerate().map(((t, a)) => if a.gap != "" { "国" + a.gap } else if t == 0 { "" } else if atoms.at(t - 1).last { "国" } else { "n" })
    let after = atoms.map(a => if a.last { "国" } else { "" })
    let beside(body) = if body == "" { 0pt } else { wide(body.first()) }
    let lone = atoms.map(a => wide(a.text))
    let first = atoms.enumerate().map(((t, a)) => wide(a.text + after.at(t)) - beside(after.at(t)))
    let within = atoms.enumerate().map(((t, a)) => wide(before.at(t) + a.text + after.at(t)) - beside(before.at(t)) - beside(after.at(t)))
    let ending = atoms.enumerate().map(((t, a)) => wide(before.at(t) + a.text) - beside(before.at(t)))
    let reach = (0pt,)
    let open = (0,)
    let gaps = (0,)
    for (t, a) in atoms.enumerate() {
      reach.push(reach.last() + within.at(t))
      open.push(open.last() + a.places)
      gaps.push(gaps.last() + if a.gap != "" { 1 } else { 0 })
    }
    let span(i, j) = if j - i == 1 { lone.at(i) } else { first.at(i) + reach.at(j - 1) - reach.at(i + 1) + ending.at(j - 1) }
    let far = (alone: 1000, most: 1e9, sum: 1e9, from: -1)
    let better(a, b) = a.alone < b.alone or (a.alone == b.alone and (
      a.most < b.most - 1e-6 or (calc.abs(a.most - b.most) <= 1e-6 and a.sum < b.sum)))
    // What a line of the atoms from i up to j costs when every line but the last is spread to the measure m: how
    // far it opens at each place, in ems; a hundred with no place to open; none when it does not fit.
    let to-open(m) = (i, j) => {
      let s = span(i, j)
      // A line before the last that holds one character alone: counted, so that a setting without one is taken
      // first. A line of one long word cannot open either, and is no fault.
      let alone = if j - i == 1 and j < n and atoms.at(i).orphan { 1 } else { 0 }
      if s > m { if j - i == 1 and not fit { (cost: 0.0, alone: alone) } else { none } } else {
        let p = open.at(j) - open.at(i) + gaps.at(j) - gaps.at(i + 1) - if atoms.at(j - 1).last { 1 } else { 0 }
        (cost: if p <= 0 { 100.0 } else { (m - s) / (p * style.size) }, alone: alone)
      }
    }
    // What it costs on lines of nearly one length: its width, in ems; and whether it is one atom alone on a line
    // before the last. The last line counts a twentieth more, so that of two settings as even the one with the
    // shorter last line is taken, as a paragraph ends; a line that ends a phrase counts a tenth less, so that a
    // caption breaks at its commas where that costs its evenness little.
    let to-even = (i, j) => {
      let s = span(i, j)
      if s > w and j - i > 1 { none } else {
        (cost: s / style.size * (if j == n { 1.05 } else if atoms.at(j - 1).pause { 0.9 } else { 1.0 }),
          alone: if j - i == 1 and j < n { 1 } else { 0 })
      }
    }
    // The best breaks on the k lines by a cost: the fewest lines of one atom, then the least of the greatest cost,
    // then the least in all. The last line is counted, or costs nothing where it only has to fit the measure m.
    let search(cost, last-counted, m) = {
      let counted = if last-counted { k } else { k - 1 }
      let table = ((far,) * (n + 1),)
      table.at(0).at(0) = (alone: 0, most: 0.0, sum: 0.0, from: -1)
      for l in range(1, counted + 1) {
        let row = (far,) * (n + 1)
        for j in range(l, n + 1 - (k - l)) {
          let best = far
          let i = j - 1
          while i >= l - 1 {
            let c = cost(i, j)
            if c == none { break }
            let before = table.at(l - 1).at(i)
            if before.most < 1e8 {
              let found = (alone: before.alone + c.alone, most: calc.max(before.most, c.cost),
                sum: before.sum + c.cost * c.cost, from: i)
              if better(found, best) { best = found }
            }
            i -= 1
          }
          row.at(j) = best
        }
        table.push(row)
      }
      let best = far
      let last = -1
      if last-counted {
        if table.at(k).at(n).most < 1e8 { best = table.at(k).at(n); last = best.from }
      } else {
        for i in range(k - 1, n) {
          let before = table.at(k - 1).at(i)
          let fits = span(i, n) <= m or (n - i == 1 and not fit)
          let lonely = n - i == 1 and atoms.at(i).orphan
          if before.most < 1e8 and fits and not lonely and better(before, best) {
            best = before
            last = i
          }
        }
      }
      if last < 0 { none } else {
        let cuts = (n, last)
        let l = k - 1
        while l > 0 {
          cuts.push(table.at(l).at(cuts.last()).from)
          l -= 1
        }
        cuts = cuts.rev()
        (most: best.most, lines: range(k).map(l => atoms.slice(cuts.at(l), cuts.at(l + 1))))
      }
    }
    if not fit {
      let found = search(to-open(w), false, w)
      // The sums are a little wider than a line as set, so a line that fits by a hair is missed: the chosen lines
      // are taken only when, measured as set, they open their loosest line less than the lines filled in turn.
      let loosest(held) = {
        let opens = held.slice(0, -1).map(line => { let o = opens-in(line, w); if o == none { 0.0 } else { o } })
        (alone: held.slice(0, -1).filter(line => line.len() == 1 and line.first().orphan).len(),
          most: calc.max(..opens), sum: opens.map(o => o * o).sum())
      }
      if found != none and found.lines.all(line => line.len() == 1 or width(line) <= w) and better(
        loosest(found.lines), loosest(lines)) { lines = found.lines }
    } else {
      let even = search(to-even, true, w)
      if even != none and even.lines.all(line => line.len() == 1 or width(line) <= w) { lines = even.lines }
    }
  }
  // A caption's measure is its widest line. It is justified to it where every other line but the last reaches it
  // within the limits of a justified line: its spaces opened by a quarter at most, its letters tracked by
  // hundredths of an em. No line is closed up: Typst breaks a line it would have to close.
  if fit and lines.len() > 1 {
    let wide(body) = measure(text(..style, body)).width
    let space = wide("n n") - wide("nn")
    let room(line) = {
      let spaces = line.slice(1).filter(a => a.gap != "").len()
      let letters = joined(line).clusters().len() - 1
      (_limits.spacing.max.ratio / 100% - 1) * space * spaces + _limits.tracking.max.em * style.size * letters
    }
    let widest = calc.max(..lines.map(width))
    if widest <= w and lines.slice(0, -1).all(line => width(line) + room(line) >= widest) {
      set-to = widest
      justified = true
    }
  }
  // A note without spaces in a narrow column: its measure is its own longest line.
  if own != none and not fit { set-to = calc.min(w, calc.max(..lines.map(width))) }
  let bound = if own != none { own } else { opening }
  (measure: set-to, lines: lines.enumerate().map(((i, line)) => {
    let places = places-of(line)
    let opens = opens-in(line, set-to)
    let rows = if width(line) <= w { 1 } else {
      int(calc.round(measure(box(width: w, { set par(leading: pitch, spacing: pitch); set-text(line) })).height / pitch)) + 1
    }
    (text: joined(line), rows: rows, last: i == lines.len() - 1,
      opens: if places > 0 and opens != none { opens } else { none },
      spread: justified and i < lines.len() - 1 and (fit or (places > 0 and opens != none and opens <= bound)))
  }))
}

/// A text within a width at a line pitch, as it is set and as it is measured; its first baseline at the box's top
/// and each line a pitch below the one before. A text that is `spread` is justified, its last line short, so a text
/// on one line is set as it is.
///
/// A text written without spaces between words is set line by line from the breaks the publisher states for it.
/// In a measure of twenty ems or more every line but the last is spread between its characters to the width; a
/// line that is not spread though it is not the last is recorded with its text (`<archpub-loose>`), for the build
/// to name. In a narrower column the text is justified to its own longest line, and no line of it is recorded.
///
/// A text written with spaces is justified as the plates' prose is, on optimized lines, hyphenated where a break
/// is cheap, where its measure is twenty ems or more. In a narrower column a line holds three or four words, and
/// justified to the column their spaces would stand apart: there the text is a caption, justified to a measure of
/// its own where one holds it, and otherwise set flush left on lines of nearly one length.
#let wrapped(body, w, style, pitch: _text.pitch, spread: false) = {
  let breaks = if spread and type(body) == str { json(_shared.files.breaks) } else { (texts: (:)) }
  let stated = if type(body) == str and w != auto { breaks.texts.at(body, default: none) } else { none }
  let narrow = w != auto and w < 20 * style.size
  let caption = stated != none and not stated.unspaced and narrow
  if stated != none and (stated.unspaced or caption) {
    box(width: w, context {
      let made = _filled(stated.atoms, breaks.opening, w, style, pitch, fit: caption,
        own: if stated.unspaced and narrow { breaks.own } else { none })
      let lines = made.lines
      box(width: w, height: (lines.map(line => line.rows).sum() - 1) * pitch, {
        let row = 0
        for line in lines {
          let set-line = text(..style, top-edge: "baseline", bottom-edge: "baseline", line.text)
          if stated.unspaced and not narrow and not line.last and not line.spread and line.rows == 1 {
            [#metadata((text: body, line: line.text, opening: line.opens)) #label(_shared.labels.loose)]
          }
          place(top + left, dy: row * pitch, if line.spread {
            box(width: made.measure, {
              set par(justify: true, leading: 0pt, spacing: 0pt, first-line-indent: 0pt, hanging-indent: 0pt)
              set par(justification-limits: _limits) if caption
              set-line
              linebreak(justify: true)
            })
          } else {
            box(width: w, { set par(leading: pitch, spacing: pitch); set-line })
          })
          row += line.rows
        }
      })
    })
  } else {
    box(width: w, {
      set par(leading: pitch, spacing: pitch)
      set par(justify: true, linebreaks: "optimized", justification-limits: _limits) if spread and w != auto
      set text(hyphenate: true, costs: (hyphenation: 40%, runt: 150%)) if spread and w != auto
      text(..style, top-edge: "baseline", bottom-edge: "baseline", body)
    })
  }
}

/// Text whose first baseline sits at b; with w it wraps within w at the given line pitch, justified when `spread`.
#let tx(x, b, body, size: "text", font: sans, weight: "regular", fill: ink, w: none, style: "normal", pitch: _text.pitch,
  spread: false, tracking: 0pt) = {
  let s = _size(size)
  let set-text(it) = text(.._style(s, font, weight, fill, style), top-edge: "baseline", bottom-edge: "baseline",
    tracking: tracking, it)
  let set-box = wrapped(body, if w == none { auto } else { w }, _style(s, font, weight, fill, style), pitch: pitch,
    spread: spread and w != none)
  place(top + left, dx: x, dy: b, set-box)
  context {
    let lines = measure(set-box)
    // A text set within a width records its glyphs' extent: its natural width when it stands on one line, the
    // width it wraps in otherwise.
    let width = calc.min(measure(set-text(body)).width, lines.width)
    let (ascent, descent) = _extent(_style(s, font, weight, fill, style), body)
    _record(x, b - ascent, width, lines.height + ascent + descent, body, s, b)
  }
}

/// One line of text ending at x, aligned right within w.
#let txr(x, b, w, body, size: "text", font: sans, weight: "regular", fill: ink) = {
  let s = _size(size)
  let line = text(.._style(s, font, weight, fill, "normal"), top-edge: "baseline", bottom-edge: "baseline", body)
  place(top + left, dx: x - w, dy: b, box(width: w, align(right, line)))
  context {
    let natural = measure(line).width
    let width = calc.min(natural.pt(), w.pt()) * 1pt
    let (ascent, descent) = _extent(_style(s, font, weight, fill, "normal"), body)
    _record(x - width, b - ascent, width, ascent + descent, body, s, b)
  }
}

/// Text centred on x within w; wrapped lines keep the overview's pitch.
#let txc(x, b, w, body, size: "text", font: sans, weight: "regular", fill: ink) = {
  let s = _size(size)
  let set-text(it) = text(.._style(s, font, weight, fill, "normal"), top-edge: "baseline", bottom-edge: "baseline", it)
  let content = align(center, { set par(leading: _overview-pitch, spacing: _overview-pitch); set-text(body) })
  place(top + left, dx: x - w / 2, dy: b, box(width: w, content))
  context {
    let natural = measure(set-text(body)).width
    let lines = measure(box(width: w, content))
    let width = calc.min(natural.pt(), w.pt()) * 1pt
    let (ascent, descent) = _extent(_style(s, font, weight, fill, "normal"), body)
    _record(x - width / 2, b - ascent, width, lines.height + ascent + descent, body, s, b)
  }
}

/// A polyline through points, butt-capped and round-joined: by default at the weight of a line between points.
#let seg(..pts, w: _line.line, c: ink, dash: none) = place(top + left, curve(
  stroke: (paint: c, thickness: w, dash: dash, cap: "butt", join: "round"),
  curve.move(pts.pos().first()),
  ..pts.pos().slice(1).map(p => curve.line(p)),
))

/// A station that is reached: a ring.
#let ring(x, y, r: 5pt, w: _line.ring, c: green) = place(top + left, dx: x - r, dy: y - r, circle(radius: r, fill: paper, stroke: w + c))
/// A station that holds state: a disc.
#let disc(x, y, r: 5pt, c: green) = place(top + left, dx: x - r, dy: y - r, circle(radius: r, fill: c))
/// An arrowhead pointing down at (x, y).
#let down(x, y, c: ochre, s: 5pt) = place(top + left, polygon(fill: c, (x, y), (x - s * 0.6, y - s), (x + s * 0.6, y - s)))
/// An arrowhead pointing up, its tip at (x, y).
#let up(x, y, c: ochre, s: 5pt) = place(top + left, polygon(fill: c, (x, y), (x - s * 0.6, y + s), (x + s * 0.6, y + s)))
/// An arrowhead pointing left at (x, y).
#let left-arrow(x, y, c: mid, s: 5pt) = place(top + left, polygon(fill: c, (x, y), (x + s, y - s * 0.6), (x + s, y + s * 0.6)))
/// An arrowhead pointing right at (x, y).
#let right-arrow(x, y, c: mid, s: 5pt) = place(top + left, polygon(fill: c, (x, y), (x - s, y - s * 0.6), (x - s, y + s * 0.6)))

/// A definition list: terms in semibold at x, definitions at x + tw within w, one per pitch.
#let dl(x, b, tw, w, rows, size: "text", pitch: _text.pitch) = {
  for (k, (term, def)) in rows.enumerate() {
    tx(x, b + k * pitch, term, weight: "semibold", size: size)
    tx(x + tw, b + k * pitch, def, w: w - tw, size: size)
  }
}

/// A head in the house serif.
#let head(x, b, body, size: "head") = tx(x, b, body, size: size, font: serif)

/// A horizontal rule across the live area or between two x positions.
#let hrule(y, x0: margin, x1: page-width - margin) = seg((x0, y), (x1, y), w: _line.rule, c: rule)

/// Whether the page is set inside the plates, where the plates' foot replaces the imprint.
#let _in-plates = _inputs.at("plates", default: "") == "true"

/// The lead's measure: two thirds of the live width in whole modules. A lead takes one line when it can; a lead
/// that wraps does so at a readable measure rather than the page's full width.
#let _lead-measure = calc.floor((page-width - 2 * margin) * 2 / 3 / _module) * _module

/// How far the masthead's base lines move down under a sheet's zone frame: the claim's ascender clears the frame's
/// inner edge and the lead's baseline keeps the body's top, as a page head's does (`_head`). Zero without a frame.
#let _frame-drop(claim) = {
  let frame = if _sheet-look == none { none } else { _page-look.at("frame", default: none) }
  if frame == none { 0pt } else {
    let inner = (frame.outer + frame.band) * 1pt
    let rise = measure(text(.._style(_size("title"), display, _title-weight, ink, "normal"), top-edge: "ascender",
      bottom-edge: "baseline", claim)).height
    (inner + _house.plates.bodyTop * 1pt + rise - _baseline.lead - _baseline.title) / 2
  }
}

/// The masthead: the work's short name, its claim, one lead sentence, and the revision it was built at.
#let masthead(name, claim, lead, read-from: none, claim-x: 196pt) = {
  let rev = _inputs.at("revision", default: "")
  let date = _inputs.at("date", default: "")
  let drop = _frame-drop(claim)
  tx(margin, _baseline.title + drop, name, size: "head", weight: "semibold")
  // A style whose face is wide stacks the claim under the name at the left margin and the lead under the claim, on
  // the baselines its page states (`masthead`); the notes keep the right of the name's line.
  let stacked = if _terminal-look == none { none } else { _terminal-look.at("masthead", default: none) }
  // The note at the right yields the title's line when the claim, in a face wider than the house's, would run into it:
  // the note then stands on the lead's line, clear of the claim and of the lead.
  let note-w = if read-from == none { 0pt } else { measure(text(size: _size("text"), font: sans, read-from)).width }
  let claim-w = measure(text(size: _size("title"), font: display, weight: _title-weight, claim)).width
  let crowded = read-from != none and claim-x + claim-w + 16pt > page-width - margin - note-w
  tx(if stacked == none { claim-x } else { margin }, (if stacked == none { _baseline.title } else { stacked.claimBaseline * 1pt }) + drop,
    claim, size: "title", font: display, weight: _title-weight)
  tx(margin, (if stacked == none { _baseline.lead } else { stacked.leadBaseline * 1pt }) + drop, lead, fill: soft, w: _lead-measure, spread: true, pitch: _overview-pitch)
  // The overview checked alone states its build in its head; in the plates the foot states it, once a page.
  if not _in-plates {
    let built = "As built at " + rev.slice(0, calc.min(7, rev.len())) + (if date != "" { " · " + date } else { "" })
    txr(page-width - margin, 34pt, 420pt, built, fill: soft)
  }
  let note-y = if stacked == none and crowded { _baseline.lead + drop } else { 50pt }
  if read-from != none { txr(page-width - margin, note-y, 420pt, read-from, fill: soft) }
}

/// The plates' foot: a rule, the work's title, release, revision and date linked to the contents, then, where the
/// index gives them, what the plates rest on — its repository, the files it was built from, the page and the data —
/// and the folio. One line at the foot's size and colour; facts the line cannot hold are refused, since text is never
/// shrunk. The line states no acceptance: the plates are typeset before anyone accepts it.
#let plates-foot(facts: (), unverified-count: none) = context {
  let plates-record = json(_shared.files.plates)
  let words = plates-record.words
  // A style that marks what the work does not vouch for states the count at the foot, clear of the facts and left of
  // the folio: a plate's own where the plate gives its count, and the edition's on every other page.
  let count = if _counts-unverified {
    if unverified-count == none { plates-record.unverified } else { unverified-count }
  } else { none }
  let count-gap = if count == none { 0pt } else {
    measure(text(size: sizes.small, count.text)).width + 32pt
  }
  hrule(_frame.rule)
  tx(margin, _frame.foot, link(<archpub-contents>, words.foot), size: "small", fill: soft)
  let at = margin + measure(text(size: sizes.small, words.foot)).width
  let facts = ((label: plates-record.style.label, value: plates-record.style.name, url: none),) + facts
  for fact in facts {
    at += 28pt
    tx(at, _frame.foot, fact.label, size: "small", fill: soft)
    at += measure(text(size: sizes.small, fact.label)).width + 8pt
    tx(at, _frame.foot, if fact.url == none { fact.value } else { link(fact.url, fact.value) },
      size: "small", fill: soft)
    at += measure(text(size: sizes.small, fact.value)).width
  }
  let limit = if count == none { page-width - margin - 60pt } else { page-width - margin - 48pt - count-gap }
  if at > limit {
    panic("plates_closing_too_long: the facts at the foot pass the folio")
  }
  if count != none {
    txr(page-width - margin - 48pt, _frame.foot, 640pt, count.text, size: "small",
      fill: if count.parts + count.relations > 0 { unverified } else { soft })
  }
  txr(page-width - margin, _frame.foot, 300pt, counter(page).display(), size: "small", fill: soft)
}

/// The imprint across the foot of the page; in the plates, the plates' foot.
#let imprint(note) = if _in-plates { plates-foot() } else {
  let rev = _inputs.at("revision", default: "")
  let date = _inputs.at("date", default: "")
  hrule(_frame.rule)
  let built = "As built from " + _model.title + " at " + rev.slice(0, calc.min(7, rev.len())) + (if date != "" { ", " + date } else { "" }) + ". "
  tx(margin, _frame.foot, built + note, size: "small", fill: soft)
  txr(page-width - margin, _frame.foot, 300pt, "Architecture Publisher", size: "small", fill: soft)
}

/// Prose sets its quotations in corner brackets: the model's words reach a page with Western curly quotes, and every
/// page of every presentation sets them as a Chinese book does (the holder, 2026-12-08: 「用「名词」这种」). The one rule
/// lives here, and a class applies it to its own content: the plates through `overview`, and the colophon page, which
/// sets no prose, does not.
#let corner-quotes(body) = {
  show "“": "「"
  show "”": "」"
  body
}

/// Apply the page: `#show: overview`.
#let overview(body) = if _in-plates { body } else {
  set page(width: page-width, height: page-height, margin: 0pt, fill: paper)
  // The model's language, as the publisher hands it to the page drawn alone and the plates' record states it: a
  // text breaks and hyphenates alike drawn alone and in the plates.
  let locale = _inputs.at("locale")
  set text(lang: locale.split("-").first(), region: if "-" in locale { locale.split("-").last() } else { none },
    font: sans, size: sizes.text, fill: ink, stretch: 100%)
  set par(leading: _text.leading, spacing: _text.leading)
  corner-quotes(body)
}

// ── The plates ─────────────────────────────────────────────────────────────────────────────────────────────
// The plates typeset a delivery in one pass from `plates.json`, which the publisher writes beside this class: a
// title page, the contents, the reading page, the overview when the model states one, one plate per view, the
// repository's structure page when the facts hold files, and an index of the parts by name. Every page after the
// title page shares one frame: the head, the body, the key line and the foot. The publisher lays each plate's
// figure out; the plates set every word, the figure's runs at the engine's positions.

#let _e = _house.plates
#let _k = 1pt / _house.plate.pixelsPerPoint
#let _pt = 1pt
/// The tracking of a label set in capitals.
#let _tracking = 1.4pt
#let _caps(body) = text(tracking: _tracking, upper(body))
#let _label(name) = text(size: sizes.small, weight: "semibold", fill: soft, _caps(name))

/// Prose: justified on optimized lines, hyphenated where a break is cheap, within the limits of a justified line, at
/// most `measure` em to a line unless `bound` is false, where the width given is the line.
#let prose(width, body, size: sizes.text, font: sans, fill: ink, pitch: _text.pitch, bound: true) = {
  set text(size: size, font: font, fill: fill, hyphenate: true, costs: (hyphenation: 40%, runt: 150%),
    top-edge: "baseline", bottom-edge: "baseline")
  set par(justify: true, linebreaks: "optimized", leading: pitch, spacing: 0pt, justification-limits: _limits)
  block(width: if bound { calc.min(width.pt(), _e.measure * size.pt()) * 1pt } else { width }, spacing: 0pt, body)
}

/// The size, face and pitch of a summary: the title page's, and the notes of the contents.
#let _summary = (size: sizes.head, font: serif, pitch: 27pt)

/// A column spread over a band: its blocks share the band's height equally, so no paper is left in one block.
#let _band(x, y, width, height, ..blocks) = place(top + left, dx: x, dy: y, block(width: width, height: height, {
  set block(spacing: 0pt)
  v(1fr)
  blocks.pos().join(v(1fr))
  v(1fr)
}))

#let _head(label, title, lead: none, label-style: (size: "head", font: sans, fill: ink)) = context {
  // A page drawn inside the sheet's zone frame sets its head in the room between the frame's inner edge and the
  // body's top, as one block centred there: the title's ascender keeps from the frame the distance the lead's
  // baseline keeps from the body. The page's own baselines stand at the page's edge, which the frame's band covers,
  // so the title and its lead move down together and keep their own distance.
  let frame = if _sheet-look == none { none } else { _page-look.at("frame", default: none) }
  let drop = if frame == none { 0pt } else {
    let inner = (frame.outer + frame.band) * 1pt
    let rise = measure(text(.._style(_size("title"), display, "regular", ink, "normal"), top-edge: "ascender",
      bottom-edge: "baseline", title)).height
    (inner + _e.bodyTop * 1pt + rise - _baseline.lead - _baseline.title) / 2
  }
  let head-base = _baseline.title + drop
  if label != none {
    tx(margin, head-base, label, size: label-style.size, font: label-style.font, fill: label-style.fill,
      weight: label-style.at("weight", default: if label-style.font == sans { "semibold" } else { "regular" }))
  }
  // The lead stands under the title, where the title begins.
  let x = if label == none { margin } else { _e.claim * 1pt }
  tx(x, head-base, title, size: "title", font: display, weight: _title-weight)
  if lead != none { tx(x, _baseline.lead + drop, lead, fill: soft, font: if _quiet-look { serif } else { sans },
    style: if _quiet-look { "italic" } else { "normal" }) }
}

/// The words of a title-block page's count of what the plate cannot verify, at the key line's size.
#let _style-note(count) = text(size: sizes.small, count.text)

/// A title-block style's mark at the page's top right, on the title's baseline as one row ending at the right margin:
/// the plates' word for a style in tracked capitals and the house's name for it in the display face. What the plate
/// cannot verify stands at the right of the key line (see `_key`). The lead's baseline stays the question's alone.
#let _style-mark(r) = context {
  if _foot-look == "title-block" and _page-look != none {
    let right = page-width - margin
    let name = text(size: sizes.head, font: display, weight: _title-weight, r.style.name)
    let label = text(size: sizes.small, weight: "semibold", fill: soft, tracking: _tracking, upper(r.style.label))
    let name-w = measure(name).width
    txr(right, _baseline.title, name-w, r.style.name, size: "head", font: display, weight: _title-weight, fill: ink)
    let label-x = right - name-w - _house.mark.gap * 1pt - measure(label).width
    tx(label-x, _baseline.title, upper(r.style.label), size: "small", weight: "semibold", fill: soft,
      tracking: _tracking)
  }
}

/// A key entry's mark: a kind's icon, drawn as the figure draws it, or the style of the boundary, an outside system or
/// a status, dashed as its row of lines names for the key. Marks are artifacts: the label beside each says what it is.
#let _sample(entry) = if "artwork" in entry {
  image(bytes("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='" + entry.color
    + "' stroke-width='" + str(_house.strokes.icon) + "' stroke-linecap='round' stroke-linejoin='round'>"
    + entry.artwork + "</svg>"),
    format: "svg", width: 13pt)
} else if entry.shape == "boundary" {
  // The boundary as the plate draws it: the weight, the dash and the gap of its row in the table of lines.
  let row = _house.lines.rows.boundary
  rect(width: 16pt, height: 10pt, radius: 3pt, stroke: (paint: rgb(_house.figure.boundary), thickness: row.stroke * _k,
    dash: row.dash.map(length => length * _k)))
} else if entry.shape == "outside" {
  // An outside part as the plate draws its card: its ground, and its outline at the weight of a card's stroke.
  rect(width: 16pt, height: 10pt, radius: 3pt, fill: rgb(_house.figure.outside),
    stroke: _house.strokes.card * _k + rgb(_house.figure.outsideStroke))
} else if entry.shape == "band" {
  rect(width: 16pt, height: 8pt, fill: rgb(entry.color))
} else if entry.shape == "length" {
  // A strip of the sample's size at the plate's own scale: as long and as thick as the plate draws a part that size.
  rect(width: entry.length * _k, height: entry.thickness * _k, fill: rgb(entry.color))
} else if entry.shape == "count" {
  // A relation's count of cited files as the plate sets it: its figures at their size, in the line's colour.
  text(font: sans, size: entry.size * _k, weight: "regular", fill: rgb(entry.color), top-edge: "cap-height",
    bottom-edge: "baseline", str(entry.count))
} else if entry.shape == "relation" or entry.shape == "hub" or entry.shape == "implied" {
  // A relation's line as the plate draws it, into the hub, where other relations already lead, or as the table of
  // lines draws a relation on the reading page: its weight, its colour, its dash where it has one, and its
  // arrowhead, which it ends inside.
  let (weight, arrow) = (entry.weight * _k, entry.arrow * _k)
  let dash = if "dash" in entry { entry.dash.split(" ").map(length => float(length) * _k) } else { none }
  box(width: 16pt + arrow, height: arrow, {
    place(left + horizon, line(length: 16pt + weight, stroke: (paint: rgb(entry.color), thickness: weight, dash: dash)))
    place(left + top, dx: 16pt, polygon(fill: rgb(entry.color), (0pt, 0pt), (arrow, arrow / 2), (0pt, arrow)))
  })
} else if entry.shape == "joint" {
  // A line that ends on another of the same relations, and the dot the plate draws where it does: its radius the same
  // share of the line's weight as the plate's, from the joint's row of the table of lines.
  let weight = entry.weight * _k
  let (paint, dot) = (rgb(entry.color), _house.lines.rows.joint.dot * weight)
  box(width: 16pt, height: 10pt, {
    place(left + top, dy: 5pt, line(length: 16pt, stroke: (paint: paint, thickness: weight)))
    place(left + top, dx: 8pt, dy: 5pt, line(length: 5pt, angle: 90deg, stroke: (paint: paint, thickness: weight)))
    place(left + top, dx: 8pt - dot, dy: 5pt - dot, circle(radius: dot, fill: paint))
  })
} else if entry.shape == "crossing" {
  // Two lines that cross without joining, as the plate draws them: the upright arches over the other in a
  // semicircle, from the crossing's row of the table of lines.
  let weight = entry.weight * _k
  let (hop, paint) = (_house.lines.rows.crossing.hop * weight, rgb(entry.color))
  // The semicircle's two quarters, as cubic Béziers whose control points stand k of the radius out.
  let k = 0.5523
  box(width: 16pt, height: 10pt, {
    place(left + top, dy: 5pt, line(length: 16pt, stroke: (paint: paint, thickness: weight)))
    place(left + top, dx: 8pt, curve(stroke: (paint: paint, thickness: weight, cap: "butt"),
      curve.move((0pt, 0pt)),
      curve.line((0pt, 5pt - hop)),
      curve.cubic((k * hop, 5pt - hop), (hop, 5pt - k * hop), (hop, 5pt)),
      curve.cubic((hop, 5pt + k * hop), (k * hop, 5pt + hop), (0pt, 5pt + hop)),
      curve.line((0pt, 10pt))))
  })
} else if entry.shape == "cell" {
  // A cell of a matrix as the plate draws it, at the plate's own scale: a square tinted as the line it stands for,
  // ruled round as the plate rules its cells, holding the count of files its relations cite where it has one; a
  // planned or retired relation's cell edged inside its rules at a relation's weight, in its status's pattern.
  let (side, edge) = (entry.side * _k, _house.lines.rows.relation.stroke * _k)
  box(width: side, height: side,
    fill: rgb(entry.tint).transparentize(entry.clear * 100%),
    stroke: _house.strokes.cellRule * _k + rgb(entry.rule), {
      if "status" in entry {
        place(center + horizon, box(width: side - edge, height: side - edge, stroke: (paint: rgb(entry.color),
          thickness: edge, dash: _house.lines.rows.at(entry.status).dash.map(length => length * _k))))
      }
      if "count" in entry {
        align(center + horizon, text(font: sans, size: entry.size * _k, weight: "regular", fill: rgb(entry.color),
          top-edge: "cap-height", bottom-edge: "baseline", str(entry.count)))
      }
    })
} else if entry.shape == "bracket" {
  // The boundary as a matrix draws it over the columns of the parts inside: a bracket whose ends turn down to them,
  // in the weight, the dash and the gap of its row in the table of lines.
  let row = _house.lines.rows.boundary
  box(width: 16pt, height: 8pt, curve(stroke: (paint: rgb(_house.figure.boundary), thickness: row.stroke * _k,
    dash: row.dash.map(length => length * _k)), curve.move((0pt, 8pt)), curve.line((0pt, 0pt)),
    curve.line((16pt, 0pt)), curve.line((16pt, 8pt))))
} else {
  // A planned or a retired relation's line as the plate draws a relation's line: at its row's weight, in the dash its
  // status's row names for the key.
  line(length: 16pt, stroke: (paint: rgb(if entry.shape == "retired" { _house.figure.retired } else { _house.palette.mid }),
    thickness: _house.lines.rows.relation.stroke * _k,
    dash: _house.lines.rows.values().find(row => row.key == entry.shape).keyDash))
}

/// A key entry's mark, centred on the middle of the text beside it, `mark.middle` em above the baseline: the middle of a
/// capital of the sans and of a Han character alike, to within a third of a point at the key's size. Its box has no
/// height, so no mark moves the line it stands in.
#let _mark(entry) = pdf.artifact(context {
  let sample = _sample(entry)
  let size = measure(sample)
  // The sample keeps its own size in a box of it: an image set in a box of no height would take none.
  box(width: size.width, height: 0pt, place(left + horizon, dy: -_house.mark.middle * 1em, box(width: size.width, height: size.height, sample)))
})

/// A plate's key: one line set by its baseline, which stands at the frame's key line on every plate. A key longer
/// than the body is wide breaks between two entries onto a second line, the two a pitch apart about the key's
/// line; an entry is never broken. A key that needs a third line, or holds an entry wider than the body, is
/// refused, since text is never shrunk. What the plate cannot verify at the pin, when there is any, stands at the
/// right end of the key line, in the accent, and the key keeps clear of it.
#let _key(entries, title, count: none) = {
  let (pitch, body) = (_text.pitch, page-width - 2 * margin)
  let set-key = text.with(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
  let items = entries.map(entry =>
    // The commit's entry stands in words alone, before the bands it dates, and without its date, which the page's
    // foot states.
    box(if entry.at("shape", default: none) == "reference" { entry.at("undated", default: entry.label) } else [#_mark(entry)#h(_house.mark.gap * 1pt)#entry.label]))
  let noted = count != none and count.parts + count.relations > 0
  context {
    // The count is measured in context, as the key's own text is.
    let count-w = if noted { measure(_style-note(count)).width + 24pt } else { 0pt }
    let room = body - count-w
    let lines = block(width: room, {
      set par(justify: false, leading: pitch, spacing: 0pt, first-line-indent: 0pt, hanging-indent: 0pt)
      set-key(items.join(h(20pt, weak: true)))
    })
    // Lines set by their baselines have no height of their own: one line measures nothing, two the pitch.
    let height = measure(lines).height
    if height > pitch + 0.5pt or items.any(item => measure(set-key(item)).width > room + 0.5pt) {
      panic("plates_key_too_long: " + title)
    }
    place(top + left, dx: margin, dy: _frame.key - height / 2, lines)
    if noted { txr(page-width - margin, _frame.key, body, count.text, size: "small", fill: unverified) }
  }
}

/// A view's summary on tinted paper with an accent edge at its left (the holder, 2026-12-08: 横版的文字说明也应该用底色块),
/// its text `w` wide at x and its first baseline at y, justified as prose. Where that takes more lines than the engine
/// broke it into (`lines`), it stands on the engine's lines. The paper covers the summary alone, reaches an inset past
/// the text's column on each side, and is as high as the text's own ascent and descent with a lift beyond each, measured
/// from the face at the summary's size (the holder, 2026-12-08: 底色块上下留白不等，块顶浮在正文区之外). `under` is handed
/// the paper's foot, for what stands below it.
#let _panel(x, y, w, body, lines: none, under: foot => none) = context {
  let (size, pitch) = (_view-summary.size, _view-summary.pitch)
  let (inset, lift) = (_house.plates.panel.inset * 1pt, _house.plates.panel.lift * 1pt)
  let justified = prose(w, body, size: size, font: serif, pitch: pitch)
  let height = measure(justified).height
  let engine = if lines == none { height } else { (lines.len() - 1) * pitch }
  let fits = lines == none or height <= engine + 0.5pt
  // A paragraph's own line height at this size and pitch, measured from the same call that sets the summary, so its
  // last baseline comes off the block's height and never off the size.
  let line = measure(prose(w, "一", size: size, font: serif, pitch: pitch)).height
  let last = if fits { y + height - line } else { y + engine }
  let ascent = measure(text(font: serif, size: size, top-edge: "ascender", bottom-edge: "baseline", "H")).height
  let descent = measure(text(font: serif, size: size, top-edge: "baseline", bottom-edge: "descender", "H")).height
  let (top-edge, foot) = (y - ascent - lift, last + descent + lift)
  place(left + top, dx: x - inset, dy: top-edge,
    pdf.artifact(rect(width: w + 2 * inset, height: foot - top-edge,
      fill: rgb(_house.figure.tint), stroke: (left: _house.plates.panel.edge * _pt + green))))
  if fits { place(left + top, dx: x, dy: y, justified) } else {
    let set-line = text.with(size: size, font: serif, fill: ink, hyphenate: false, top-edge: "baseline",
      bottom-edge: "baseline")
    for (i, value) in lines.enumerate() {
      if measure(set-line(value)).width > w + 0.5pt { panic("plates_text_wider: " + value) }
      place(left + top, dx: x, dy: y + i * pitch, set-line(value))
    }
  }
  under(foot)
}

/// A plate's words beside a figure whose parts have no notes: the view's summary, and, in a style that keeps its accent
/// for what the work does not vouch for, the parts the plate draws in a table ruled across only, each with the files it
/// claims at the pin and the accent on a part that claims none. Words that pass the body's foot are refused, since text
/// is never shrunk.
#let _reading(p, x, w) = {
  let (body-top, body-foot) = (_e.bodyTop * 1pt, _frame.body-bottom)
  let schedule-table = grid(
    columns: (1fr, auto),
    // Each later cell's left inset is the gap between columns, so a row's rule runs unbroken across.
    inset: (x, y) => (left: if x == 0 { 0pt } else { 12pt }, right: 0pt, top: 7pt, bottom: 7pt),
    align: (x, y) => if x == 1 { right } else { left },
    stroke: (x, y) => (bottom: _line.hair + rule),
    text(size: sizes.small, weight: "semibold", fill: soft, tracking: _tracking, upper(p.sheet.owns)),
    "",
    ..p.schedule.map(entry => (
      text(size: sizes.text, weight: "semibold", font: sans, fill: ink, entry.item),
      if entry.files == 0 {
        text(size: sizes.text, font: sans, fill: unverified, p.sheet.noFile)
      } else {
        text(size: sizes.text, font: sans, fill: soft, str(entry.files))
      },
    )).flatten(),
  )
  let within(foot) = if foot > body-foot { panic("plates_reading_too_long: " + p.title) }
  // The table stands on the plate's own paper, as notes do, a summary's pitch under the summary or at the body's top.
  let table(top-edge) = if _counts-unverified and p.schedule.len() > 0 {
    let set-table = block(width: w, schedule-table)
    within(top-edge + measure(set-table).height)
    place(left + top, dx: x, dy: top-edge, set-table)
  }
  if p.summary == none { context table(body-top) } else {
    _panel(x, body-top + _view-summary.pitch, w, p.summary, under: foot => {
      within(foot)
      table(foot + _view-summary.pitch)
    })
  }
}

/// A line spread to a measure as a justified paragraph's line is: between the characters of a script written without
/// word spaces, and at its spaces. A line already as wide as its measure is set as it is, since a paragraph would
/// break it in two; one wider than its measure by more than half a point is refused.
#let _spread(body, width, value) = context {
  let natural = measure(body).width
  if natural > width + 0.5pt { panic("plates_text_wider: " + value) }
  if natural >= width { body } else {
    box(width: width, {
      set par(justify: true, leading: 0pt, spacing: 0pt, first-line-indent: 0pt, hanging-indent: 0pt)
      body
      linebreak(justify: true)
    })
  }
}

/// A number's disc, centred at x and y: one size on every card and before every note of a plate, its number in the
/// paper's colour.
#let _disc(x, y, number, d) = {
  let r = d.radius * 1pt
  // A drawing set marks a number in a square ruled in ink, a monograph sets the number alone, the house in a disc.
  if _mark-look == "square" {
    place(top + left, dx: x - r, dy: y - r, pdf.artifact(rect(width: 2 * r, height: 2 * r, fill: paper,
      stroke: _line.rule + ink)))
  } else if _mark-look == "disc" {
    place(top + left, dx: x - r, dy: y - r, pdf.artifact(circle(radius: r, fill: green)))
  }
  place(top + left, dx: x - r, dy: y - r, box(width: 2 * r, height: 2 * r, align(center + horizon,
    text(font: sans, size: d.size * 1pt, weight: if _mark-look == "number" { "regular" } else { "semibold" },
      fill: if _mark-look == "disc" { paper } else { ink }, str(number)))))
}

/// A card's number, as its note's: on the corner the engine names, or, in a monograph, a superior figure after the
/// card's name. `k` is the scale of the drawing the card stands in, whose left and top are at x and y.
#let _numbered(d, runs, disc, k, x, y) = if _mark-look != "number" {
  _disc(x + d.x * k, y + d.y * k, d.number, disc)
} else {
  let name = runs.find(r => r.at("component", default: none) == d.id)
  if name != none {
    let set-run = text.with(font: sans, size: name.size * k, weight: if name.weight >= 600 { "semibold" } else { "regular" })
    context place(top + left, dx: x + name.x * k + measure(set-run(name.text)).width + _line.smallRing,
      dy: y + (name.baseline - name.size * 0.42) * k,
      text(font: sans, size: name.size * 0.6 * k, fill: ink, top-edge: "baseline", bottom-edge: "baseline", str(d.number)))
  }
}

/// A plate's part notes as the engine set them (src/poster/compose/notes.mjs), in one column at its place in the body.
/// The view's summary stands at their head (`_panel`), and each note on the engine's lines and baselines an indent in,
/// its number's disc in the indent on its first line; a line that names a measure is spread to it. A line wider than its
/// column is refused, since text is never shrunk. In a style that counts what it cannot verify, the notes stand in for
/// the one-ink table: each note's name carries the files its part claims at the pin at its right end, the accent where
/// it claims none, and a hair rule closes each note across the column.
#let _notes(n) = {
  let body-top = _e.bodyTop * 1pt
  let set-run(r) = text(font: sans, size: r.size * 1pt, weight: if r.weight >= 600 { "semibold" } else { "regular" },
    fill: if r.fill == "ink" { ink } else { soft }, hyphenate: false, top-edge: "baseline", bottom-edge: "baseline",
    r.text)
  let placed(r) = if "measure" in r { _spread(set-run(r), r.measure * 1pt, r.text) } else { set-run(r) }
  let s = n.summary
  if s.lines.len() > 0 {
    _panel(margin + s.x * 1pt, body-top + s.first * 1pt, s.width * 1pt, s.text, lines: s.lines)
  }
  context {
    for column in n.columns {
      let x = margin + column.x * 1pt
      for entry in column.lines {
        let body = box(entry.runs.map(placed).join())
        if measure(body).width > (column.width - entry.x) * 1pt + 0.5pt {
          panic("plates_text_wider: " + entry.runs.map(r => r.text).join())
        }
        place(left + top, dx: x + entry.x * 1pt, dy: body-top + entry.y * 1pt, body)
        // A style that counts what it cannot verify tables its notes: the files the note's part claims at the pin
        // stand at its name line's right end, the accent where it claims none, and a hair rule closes each note
        // across the column.
        if entry.at("fileCount", default: none) != none {
          let count = entry.fileCount
          let side = text(font: sans, size: entry.runs.first().size * 1pt, fill: if count.none and _counts-unverified { unverified } else { soft }, top-edge: "baseline", bottom-edge: "baseline", count.said)
          place(left + top, dx: x + column.width * 1pt - measure(side).width, dy: body-top + entry.y * 1pt, side)
        }
        if _counts-unverified and entry.at("end", default: false) {
          place(left + top, dx: x + entry.x * 1pt, dy: body-top + entry.y * 1pt + 6pt,
            pdf.artifact(line(length: (column.width - entry.x) * 1pt, stroke: _line.hair + rule)))
        }
      }
      for d in column.discs {
        _disc(x + n.disc.radius * 1pt, body-top + d.y * 1pt - _house.mark.middle * sizes.text, d.number, n.disc)
      }
    }
  }
}

/// The drawing set's zone frame (src/house.json `styles.drawing.page.frame`): a border in the page's margin and a band
/// beside it divided into numbered columns and lettered rows, as a sheet's grid reference. The frame closes on the
/// title block's rule, which draws its bottom edge; a foot that is no title block leaves the frame to close itself.
#let _zone-frame(f) = pdf.artifact({
  let (outer, band) = (f.outer * 1pt, f.band * 1pt)
  // The frame's two weights as lengths, converted once: a stroke's width is a token, never a number of its own.
  let (heavy, fine) = (f.heavy * 1pt, f.fine * 1pt)
  let inner = outer + band
  // A sheet's frame closes a band below its sheet, at the page's own margin; any other frame on the foot's rule.
  let bottom = if _sheet-look != none { page-height - outer } else { _frame.rule }
  // Two borders across the top and down both sides, and the inner one along the title block's rule.
  seg((outer, outer), (page-width - outer, outer), w: fine, c: ink)
  seg((inner, inner), (page-width - inner, inner), w: heavy, c: ink)
  seg((outer, outer), (outer, bottom), w: fine, c: ink)
  seg((page-width - outer, outer), (page-width - outer, bottom), w: fine, c: ink)
  seg((inner, inner), (inner, bottom), w: heavy, c: ink)
  seg((page-width - inner, inner), (page-width - inner, bottom), w: heavy, c: ink)
  if _foot-look != "title-block" {
    seg((outer, bottom), (page-width - outer, bottom), w: fine, c: ink)
    seg((inner, bottom), (page-width - inner, bottom), w: heavy, c: ink)
  }
  let mark(t) = text(font: mono, size: band * 0.56, fill: ink, t)
  // The columns above: a number in each, its divisions crossing the band.
  let across = (page-width - 2 * inner) / f.columns
  for i in range(f.columns) {
    if i > 0 { seg((inner + i * across, outer), (inner + i * across, inner), w: fine, c: ink) }
    place(top + left, dx: inner + i * across, dy: outer, box(width: across, height: band,
      align(center + horizon, mark(str(i + 1)))))
  }
  // A sheet numbers its columns along the bottom band as well, as a drawing sheet does.
  if _sheet-look != none {
    // The band along the foot is closed by its own inner rule, as the band above is: a page without a block would
    // leave the numbers hanging without an edge.
    seg((inner, bottom - band), (page-width - inner, bottom - band), w: heavy, c: ink)
    for i in range(f.columns) {
      if i > 0 { seg((inner + i * across, bottom - band), (inner + i * across, bottom), w: fine, c: ink) }
      place(top + left, dx: inner + i * across, dy: bottom - band, box(width: across, height: band,
        align(center + horizon, mark(str(i + 1)))))
    }
  }
  // The rows down both sides: a letter in each.
  let down = (bottom - inner) / f.rows
  for j in range(f.rows) {
    if j > 0 {
      seg((outer, inner + j * down), (inner, inner + j * down), w: fine, c: ink)
      seg((page-width - inner, inner + j * down), (page-width - outer, inner + j * down), w: fine, c: ink)
    }
    for x in (outer, page-width - inner) {
      place(top + left, dx: x, dy: inner + j * down, box(width: band, height: down,
        align(center + horizon, mark("ABCDEFGH".at(j)))))
    }
  }
})

/// A plate's title block in place of the foot (ISO 7200's data fields, as `sheetOf` in src/plates/record.mjs gives
/// them): under the foot's rule, on the foot's baseline, each field's label in capitals and its value, a hair rule
/// between two fields, the work's title a link to the contents. At the right margin the locator: its label, then each
/// plate's number, this plate's in ink, and under it the parts that plate draws first, a small square each in two rows,
/// those this plate draws inked. A block wider than the body is refused, since text is never shrunk.
#let _title-block(p) = {
  let s = p.sheet
  // A drawing set rules its title block in ink, as heavy as its frame's inner border is fine; a style without a
  // frame has no heavy rule to give it, so it keeps the house's foot.
  let drawn = _foot-look == "title-block" and _page-look != none and _page-look.at("frame", default: none) != none
  let block-hair = if drawn { ink } else { rule }
  if drawn {
    let heavy = _page-look.frame.heavy * 1pt
    seg((margin, _frame.rule), (page-width - margin, _frame.rule), w: heavy, c: ink)
  }
  else { hrule(_frame.rule) }
  let y = _frame.foot
  let (gap, between, side, step, group) = (20pt, 5pt, 5pt, 7pt, 9pt)
  let name(t) = text(size: sizes.small, weight: "semibold", fill: soft, tracking: _tracking, top-edge: "baseline",
    bottom-edge: "baseline", upper(t))
  let value(t, own: false) = text(size: sizes.small, weight: if own { "semibold" } else { "regular" },
    fill: if own { ink } else { soft }, top-edge: "baseline", bottom-edge: "baseline", t)
  let cell(c) = box[#name(c.label)#h(between)#text(size: sizes.small, fill: ink, top-edge: "baseline", bottom-edge: "baseline", c.value)]
  let hair(x) = place(top + left, dx: x, dy: _frame.rule + 6pt, pdf.artifact(line(length: page-height - _frame.rule - 14pt,
    angle: 90deg, stroke: _line.hair + block-hair)))
  let squares(g) = if g.inked.len() == 0 { 0pt } else { 3pt + calc.ceil(g.inked.len() / 2) * step - (step - side) }
  context {
    let widths = s.cells.map(c => measure(cell(c)).width)
    // A drawing set's plate cell already names the sheet among all of them (SHEET 1 OF 6), as its prototype does, so
    // it draws no locator; the house's title block adds the locator and sets the plate cell as a position.
    let numbers = if drawn { () } else { s.locator.groups.map(g => measure(value(g.number, own: g.own)).width) }
    let locator = if drawn { 0pt } else {
      measure(name(s.locator.label)).width + between + numbers.sum() + s.locator.groups.map(squares).sum() + (s.locator.groups.len() - 1) * group
    }
    let needed = widths.sum() + gap * s.cells.len() + locator
    let room = page-width - 2 * margin
    if needed > room {
      panic("plates_title_block_too_long: " + p.title + " (needs " + str(needed / 1pt) + " pt, room " + str(room / 1pt) + " pt)")
    }
    let x = margin
    for (i, c) in s.cells.enumerate() {
      if i > 0 { hair(x - gap / 2) }
      place(top + left, dx: x, dy: y, if i == 0 { link(<archpub-contents>, cell(c)) } else { cell(c) })
      x += widths.at(i) + gap
    }
    if not drawn {
      let lx = page-width - margin - locator
      hair(lx - gap / 2)
      place(top + left, dx: lx, dy: y, name(s.locator.label))
      let middle = y - _house.mark.middle * sizes.small
      let gx = lx + measure(name(s.locator.label)).width + between
      for (i, g) in s.locator.groups.enumerate() {
        place(top + left, dx: gx, dy: y, value(g.number, own: g.own))
        let sx = gx + numbers.at(i) + 3pt
        for (j, on) in g.inked.enumerate() {
          let (column, row) = (calc.floor(j / 2), calc.rem(j, 2))
          place(top + left, dx: sx + column * step, dy: middle - step + (step - side) / 2 + row * step,
            pdf.artifact(rect(width: side, height: side, fill: if on { green } else { none },
              stroke: if on { none } else { _line.rule + mid })))
        }
        gx += numbers.at(i) + squares(g) + group
      }
    }
  }
}

/// One plate: its shapes as an artifact, its runs as text at the engine's positions, its card titles linked to the
/// files they cite, a run that names a measure spread to it, the whole one figure named by its title and question.
///
/// The shapes reach the page nested, unchanged, in a square canvas as wide as the page less a hair, set at the
/// page's origin. Typst's PNG export draws an SVG image into a texture as many texels wide and high as the image
/// is in pixels, rounded up, and paints each pixel from its nearest texel. An image set at the margin is a
/// fraction of a pixel smaller than its texture at most picture widths, and one column or row of texels is then
/// left out, with the line that stands there: at the delivered widths the column at the figure's middle. A canvas
/// a hair under the page's width in both directions has a texture of exactly the picture's width in both, at any
/// width a caller names, so each pixel is one texel; a canvas of the page's own height would not, since nine
/// sixteenths of a width is seldom whole. The canvas reaches below the page, where it holds nothing and the page
/// cuts it off. It shows as many of the figure's px as it is wide in points at the figure's scale, so the figure
/// keeps its size and its place, in the PDF too.
#let _hair = 0.01pt
#let _plate(p) = {
  let body = page-width - 2 * margin
  let k = 1pt / p.frame.pixelsPerPoint
  let (figure-left, figure-top) = (p.frame.x * 1pt, p.frame.y * 1pt)
  let (width, height) = (p.frame.width * 1pt, p.frame.height * 1pt)
  if p.notes != none { _notes(p.notes) }
  // The register's figure gives up width to its reading; a page that states its figure's box has its own columns.
  if p.beside {
    let (share, gutter) = (_house.plates.grid.figure, _house.plates.grid.gutter * 1pt)
    _reading(p, margin + body * share + gutter, body * (1 - share) - gutter)
  }
  place(top + left, dx: figure-left, dy: figure-top, figure(alt: p.alt, box(width: width, height: height, {
    let canvas = (width: page-width - _hair, height: page-width - _hair)
    let shown = (canvas.width / k, canvas.height / k).map(str)
    place(top + left, dx: -figure-left, dy: -figure-top, pdf.artifact(image(bytes("<svg xmlns='http://www.w3.org/2000/svg' width='"
      + shown.at(0) + "' height='" + shown.at(1) + "' viewBox='-" + str(figure-left / k) + " -" + str(figure-top / k) + " "
      + shown.join(" ") + "'>" + read(p.file) + "</svg>"), format: "svg", width: canvas.width, height: canvas.height)))
    for r in p.runs {
      let set-run = text.with(font: if r.at("face", default: "sans") == "mono" { mono } else { sans },
        size: r.size * k, weight: if r.weight >= 600 { "semibold" } else { "regular" },
        style: if r.at("italic", default: false) { "italic" } else { "normal" },
        fill: rgb(r.color), top-edge: "baseline", bottom-edge: "baseline")
      place(top + left, dx: r.x * k, dy: r.baseline * k,
        if r.at("measure", default: none) != none { _spread(set-run(r.text), r.measure * k, r.text) } else { set-run(r.text) })
      // A spread run is checked against its measure where it is set; any other against the width the engine measured.
      context if r.at("measure", default: none) == none and measure(set-run(r.text)).width > r.width * k + 0.5pt { panic("plates_text_wider: " + r.text) }
      // A part's name leads to its paragraph in the index, whose paths lead to the source.
      if "component" in r and r.component in p.parts {
        place(top + left, dx: r.x * k, dy: (r.baseline - r.size) * k,
          link(label(p.parts.at(r.component)), box(width: r.width * k, height: r.size * 1.3 * k)))
      }
    }
  })))
  // Each noted card's number, on the corner the engine found clear, as its note's.
  for d in p.discs { _numbered(d, p.runs, p.notes.disc, k, figure-left, figure-top) }
}

/// A sheet's marks on its figure: a part's number in a ruled square at the corner of its card, as a drawing set
/// numbers what it draws, and a relation's mark in a ring on its wire. Both read as the schedule does, so
/// a code found on a card is found in the schedule by the same letters and number.
#let _sheet-marks(p) = {
  let sh = _sheet-look
  let (x0, y0) = (p.frame.x * 1pt, p.frame.y * 1pt)
  let pt(n) = n * 1pt
  let k = 1pt / p.frame.pixelsPerPoint
  let size = sh.markSize * 1pt
  let height = sh.markHeight * 1pt
  // A mark's box is its capitals' own height, so that the box centres the letters inside the square or ring, not
  // their baseline.
  let set-mark(it) = text(font: mono, size: size, weight: "bold", fill: ink, top-edge: "cap-height",
    bottom-edge: "baseline", it)
  let plaque(w, it) = pdf.artifact(box(width: w, height: height, fill: paper, stroke: pt(sh.block.hair) + ink,
    align(center + horizon, set-mark(it))))
  // A relation's mark is a circle, its number inside, as a drawing set rings the mark on a line.
  let ring-mark(size, it, width: auto) = pdf.artifact(box(width: if width == auto { size } else { width },
    height: size, radius: size / 2, fill: paper,
    stroke: pt(sh.block.hair) + ink, align(center + horizon, set-mark(it))))
  // A part's code: a square in the card's own corner, inside its outline, as the prototype sets it.
  for c in p.schedule {
    place(top + left, dx: x0 + c.x * k, dy: y0 + c.y * k, plaque(sh.markWidth * 1pt, c.code))
  }
  // A relation's mark: its ring on the middle of the box the figure cleared for it on its wire, so the ring's centre
  // stands on the line.
  for m in p.relationMarks {
    let circle = sh.relationWidth * 1pt
    // A relation's number in parentheses is wider than its ring is tall: the ring becomes a stadium of the box the
    // figure cleared for it, its height the ring's.
    let wide = if m.mark.starts-with("(") { sh.impliedWidth * 1pt } else { circle }
    place(top + left, dx: x0 + (m.box.x + m.box.width / 2) * k - wide / 2,
      dy: y0 + (m.box.y + m.box.height / 2) * k - circle / 2, ring-mark(circle, m.mark, width: wide))
  }
}

/// The band's module: its depth over the rows it holds (`block.rows`). Every rule the sheet draws across its band stands
/// on a row of it, and every cell of the reading column is a whole number of it deep, so the column keeps the band's
/// measure.
#let _sheet-module = if _sheet-look == none { none } else {
  let g = _sheet-look.block
  (_sheet-look.edges.bottom - _sheet-look.edges.top) * 1pt / (g.rows.caption + g.rows.names + g.rows.body)
}

/// A sheet's reading column beside its figure, in the frame's columns the sheet's cut gives the drawing block
/// (src/house.mjs), its left rule the block's carried up to the frame's inner border. It is ruled into cells as the
/// band is, each a whole number of the band's modules deep and opened by a caption row as the schedules are: at the
/// column's head the view, its number in the caption and its question under it, the sheet's headline as the work's
/// title heads the block, in a cell as deep as the tokens state (`reading.depth`), its lines balanced to one length;
/// under it the general notes, numbered with their lines hanging beside their numbers; and on the column's floor the
/// key, when the style states one (`key`), a row for each mark the figure draws and cannot say in words. A key's
/// specimen is cut from the figure's own hand, the sizes and strokes the figure draws that mark in, and is named by the
/// schedule's column it is found under: a part's number in its square and a relation's number in its ring; every other
/// mark is the plate's own key entry, drawn and named as the plate's key draws and names it, but the package boundary,
/// which the sheet draws as its chain line and names the package's edge. The cells stand where the tokens put them, not
/// where their words end: a question or notes longer than their cell stop the page rather than move a rule.
#let _sheet-reading(p) = {
  let sh = _sheet-look
  let g = sh.block
  let r = sh.reading
  let s = p.sheet
  let pt(n) = n * 1pt
  let m = _sheet-module
  let (x0, x1) = (sh.edges.drawing * 1pt, _sheet-look.edges.right * 1pt)
  let (head, floor) = (_sheet-look.edges.head * 1pt, sh.edges.top * 1pt)
  let pad = pt(g.pad)
  let (x, w) = (x0 + pad, x1 - x0 - 2 * pad)
  let across(y, weight, c: ink) = seg((x0, y), (x1, y), w: pt(weight), c: c)
  let mid(x, y0, y1, it) = place(top + left, dx: x, dy: y0, box(height: y1 - y0, align(horizon, it)))
  let run(it, font: sans, size: g.text, weight: "regular", fill: ink, tracking: 0) = text(font: font,
    size: pt(size), weight: weight, fill: fill, tracking: pt(tracking), top-edge: "cap-height", bottom-edge: "baseline", it)
  // A cell's caption row: the cell's rule over it, its name in the row's middle, a hair rule under it; a note, where
  // the row carries one, stands at the row's right.
  let caption(y, name, note: none) = {
    across(y, g.cell)
    mid(x, y, y + g.rows.caption * m, run(upper(name), size: g.head, weight: "bold", tracking: g.headTracking))
    if note != none { context mid(x + w - measure(note).width, y, y + g.rows.caption * m, note) }
    across(y + g.rows.caption * m, g.hair)
  }
  // The marks the key names, in the order a reader meets them: the parts, the relations on their wires, then the
  // plate's own key.
  let set-mark(it) = text(font: mono, size: sh.markSize * 1pt, weight: "bold", fill: ink, top-edge: "cap-height",
    bottom-edge: "baseline", it)
  let plaque(it) = pdf.artifact(box(width: sh.markWidth * 1pt, height: sh.markHeight * 1pt, fill: paper,
    stroke: pt(g.hair) + ink, align(center + horizon, set-mark(it))))
  let ring(it) = pdf.artifact(box(width: sh.relationWidth * 1pt, height: sh.relationWidth * 1pt, radius: 50%,
    fill: paper, stroke: pt(g.hair) + ink, align(center + horizon, set-mark(it))))
  let row = _house.lines.rows.boundary
  // The chain line's specimen is as long as the widest specimen's column, so its long dash and its dot both show.
  let edge = pdf.artifact(line(length: sh.impliedWidth * 1pt, stroke: (paint: rgb(_house.figure.boundary),
    thickness: row.stroke * _k, dash: row.dash.map(length => length * _k))))
  let marks = ()
  if sh.key != none {
    if p.schedule.len() > 0 { marks.push((plaque(p.schedule.at(0).code), s.partNumber)) }
    // A relation's number is its plain ring, whatever the first relation on the plate is: the parentheses are the
    // lighter line's, which the key names in its own row.
    if p.relationMarks.len() > 0 { marks.push((ring("R1"), s.relationNumber)) }
    // Then every other mark the plate's own key names, drawn and named as it draws and names them: the count of a
    // relation's cited files, the lighter line, a joint and a crossing, the boundary, the outside ground and the
    // statuses. The commit the bands count from is the title block's, and a sheet draws no band and no strip.
    for entry in p.marks.filter(entry => entry.at("shape", default: none) not in ("reference", "band", "length")) {
      let boundary = entry.at("shape", default: none) == "boundary"
      marks.push(if boundary { (edge, s.package) } else { (pdf.artifact(_sample(entry)), entry.label) })
    }
  }
  // The cells' rules: the notes' under the question's cell, the key's as deep over the floor as its rows need.
  let asked = head + r.depth * m
  let keyed = if marks.len() == 0 { floor } else { floor - (g.rows.caption + marks.len() * sh.key.row) * m }
  seg((x0, head), (x0, floor), w: pt(g.cell), c: ink)
  // A group's expansion names the card it opens and the sheet it stands on, linked to that sheet.
  let note = if s.at("expands", default: none) == none { none } else {
    link(label(s.expandsKey), run(s.expands, size: g.head, weight: "bold", fill: green, tracking: g.headTracking))
  }
  caption(head, s.view + " " + p.number, note: note)
  let said = head + g.rows.caption * m + pt(r.question)
  let set-ask = text.with(font: sans, size: pt(r.size), fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let ask(width, it) = block(width: width, { set par(justify: false, leading: pt(r.pitch), spacing: 0pt); it })
  caption(asked, s.generalNotes)
  context {
    // The question's lines balanced. One that takes two lines breaks where its words part: after a stop or a comma,
    // the most even such break that leaves both lines inside the column, or else at a space, so long as its longer
    // line passes half the question by no more than the tokens allow (`reading.uneven`, in the question's size); any
    // other question is set at the narrowest measure that keeps as many lines as the column's width needs.
    let natural = measure(set-ask(p.question)).width
    let lines = calc.ceil(natural / w)
    let parts = p.question.clusters()
    let stops = "，、；：。？！,;:"
    let breaks = range(1, parts.len()).filter(i => parts.at(i - 1) in stops or parts.at(i) == " ").map(i => {
      let (first, rest) = (parts.slice(0, i).join().trim(), parts.slice(i).join().trim())
      let wide = calc.max(measure(set-ask(first)).width, measure(set-ask(rest)).width)
      (first: first, rest: rest, stop: parts.at(i - 1) in stops, wide: wide)
    }).filter(one => one.wide <= w and one.wide <= natural / 2 + r.uneven * pt(r.size))
    let kept = breaks.filter(one => one.stop)
    let best = (if kept.len() > 0 { kept } else { breaks }).sorted(key: one => one.wide).at(0, default: none)
    let posed = if lines == 2 and best != none {
      ask(w, { set-ask(best.first); linebreak(); set-ask(best.rest) })
    } else {
      let deep = (lines - 1) * pt(r.pitch)
      let tries = range(0, 40).map(i => calc.min(w, natural / lines + i * pt(r.size) / 4))
      let width = tries.find(one => measure(ask(one, set-ask(p.question))).height <= deep + 0.1pt)
      ask(if width == none { w } else { width }, set-ask(p.question))
    }
    place(top + left, dx: x, dy: said, posed)
    if said + measure(posed).height + pad > asked {
      panic("overview_sheet_refused: the view's question runs past its cell")
    }
    let y = asked + g.rows.caption * m + pt(g.notes.first)
    for (i, note) in p.at("generalNotes", default: ()).enumerate() {
      place(top + left, dx: x, dy: y, text(font: mono, size: pt(g.label), fill: soft,
        top-edge: "baseline", bottom-edge: "baseline", str(i + 1) + "."))
      let words = block(width: w - pt(g.notes.indent), {
        set par(leading: pt(g.notes.pitch), spacing: 0pt)
        text(font: sans, size: pt(g.text), fill: ink, top-edge: "baseline", bottom-edge: "baseline", note)
      })
      place(top + left, dx: x + pt(g.notes.indent), dy: y, words)
      let bottom = y + measure(words).height
      if bottom + pad > keyed { panic("overview_sheet_refused: the general notes run past their cell, over the key") }
      y = bottom + pt(g.notes.pitch) + pt(g.notes.after)
    }
  }
  if marks.len() > 0 {
    caption(keyed, s.key)
    let first = keyed + g.rows.caption * m
    for (i, (specimen, name)) in marks.enumerate() {
      let (y0, y1) = (first + i * sh.key.row * m, first + (i + 1) * sh.key.row * m)
      if i > 0 { across(y0, g.hair, c: rule) }
      // Every specimen stands on one axis: centred in a column as wide as the widest of them, the stadium a relation
      // another relation already leads to is numbered in.
      mid(x, y0, y1, box(width: sh.impliedWidth * 1pt, align(center, specimen)))
      mid(x0 + pt(sh.key.label), y0, y1, run(name, size: sh.key.text))
    }
  }
}

/// A sheet's drawing block at the frame's right: the work over the view, the two as one group in the middle of the
/// caption's and the names' rows, the title's gap apart, then the sheet's fields two to a row, each over two of the
/// body's rows: its name in the first and its value in the second. Its last field is the acceptance, blank until a
/// record accepts the delivery. It stands from `top` down through the band's rows, ruled at the frame's weight; the
/// sheet's band places it there, and the continuation page at the page's head.
#let _sheet-drawing(p, head) = {
  let sh = _sheet-look
  let g = sh.block
  let s = p.sheet
  let pt(n) = n * 1pt
  let module = _sheet-module
  let band-right = sh.edges.right * 1pt
  let drawing = sh.edges.drawing * 1pt
  let pad = pt(g.pad)
  let bottom = head + (g.rows.caption + g.rows.names + g.rows.body) * module
  let names-rule = head + (g.rows.caption + g.rows.names) * module
  let row-top(i) = names-rule + i * module
  let mid(x, y0, y1, it) = place(top + left, dx: x, dy: y0, box(height: y1 - y0, align(horizon, it)))
  let run(it, font: sans, size: g.text, weight: "regular", fill: ink, tracking: 0) = text(font: font,
    size: pt(size), weight: weight, fill: fill, tracking: pt(tracking), top-edge: "cap-height", bottom-edge: "baseline", it)
  let label(name) = run(upper(name), font: mono, size: g.label, fill: soft, tracking: g.labelTracking)
  let across(x0, x1, y, w, c: ink) = seg((x0, y), (x1, y), w: pt(w), c: c)
  across(drawing, band-right, head, g.frame)
  across(drawing, band-right, bottom, g.frame)
  seg((drawing, head), (drawing, bottom), w: pt(g.frame), c: ink)
  seg((band-right, head), (band-right, bottom), w: pt(g.frame), c: ink)
  let tt = g.title
  let block-width = band-right - drawing - 2 * pad
  let work = run(s.work, size: tt.workSize, weight: "bold", tracking: tt.workTracking)
  let view-title = run(p.title, fill: soft, tracking: tt.viewTracking)
  context {
    for (name, it) in ((s.work, work), (p.title, view-title)) {
      if measure(it).width > block-width { panic("plates_text_wider: " + name) }
    }
  }
  mid(drawing + pad, head, names-rule, stack(dir: ttb, spacing: pt(tt.gap), work, view-title))
  across(drawing, band-right, names-rule, g.cell)
  let fields = s.drawing + ((label: s.accepted, value: ""),)
  let lines = calc.ceil(fields.len() / 2)
  let span = g.rows.body / lines
  let half = (band-right - drawing) / 2
  seg((drawing + half, names-rule), (drawing + half, bottom), w: pt(tt.rule), c: ink)
  context {
    for k in range(lines) {
      let (y0, y1) = (row-top(k * span), row-top((k + 1) * span))
      if k > 0 { across(drawing, band-right, y0, tt.rule) }
      for j in range(2) {
        if 2 * k + j < fields.len() {
          let field = fields.at(2 * k + j)
          let x = drawing + j * half + pad
          let name = label(field.label)
          let value = run(field.value, font: mono, size: tt.valueSize)
          if measure(name).width > half - 2 * pad { panic("plates_text_wider: " + field.label) }
          if measure(value).width > half - 2 * pad { panic("plates_text_wider: " + field.value) }
          mid(x, y0, (y0 + y1) / 2, name)
          mid(x, (y0 + y1) / 2, y1, value)
        }
      }
    }
  }
}

/// A sheet's schedule layout: the fixed columns in points (`block.columns`) and the groups each schedule stands in
/// (`block.groups`), the parts in zones 1–3 of the band's eight and the relations in zones 4–6. Each cell is three
/// zones wide and its groups divide it evenly; a group stands `block.rows.body` rows deep.
#let _sheet-columns() = {
  let g = _sheet-look.block
  (
    number: g.columns.number * 1pt,
    item: g.columns.item * 1pt,
    kind: g.columns.kind * 1pt,
    relation: g.columns.relation * 1pt,
    groups: g.groups,
    rows: g.rows.body,
  )
}


/// A sheet's band under its figure (`styles.drawing.page.sheet`), three cells on the frame's columns: the schedule of
/// parts, the schedule of relations and the drawing block. The band is one module deep throughout: its height is
/// divided into the rows the tokens count (`block.rows`), a caption's, the column names' and the body's, and every
/// horizontal rule of the three cells stands on one of those divisions, so a rule in one cell continues a rule in the
/// next. Each word stands in its row's middle, by its capitals, and inset from its column's rule by one pad. Each
/// schedule stands in fixed columns and groups (`_sheet-columns`), eight rows to a group; the parts name each part
/// by its number, its name and its kind, and the relations each relation by its mark and its words. A schedule past
/// its groups' rows is refused (`plates_schedule_over`), and a word wider than its column (`plates_text_wider`,
/// `plates_relations_wider`): the band never takes a word's measure and never carries a schedule on. The drawing
/// block states the work and the view in the caption's and the names' rows, then the sheet's fields two to a row,
/// each over two of the body's rows: its name in the first and its value in the second. Its last field is the
/// acceptance: blank until a record accepts the delivery, whose colophon states who accepted which bytes and when.
#let _sheet-block(p) = {
  let sh = _sheet-look
  let g = sh.block
  let s = p.sheet
  let pt(n) = n * 1pt
  let (band-top, band-bottom) = (sh.edges.top * 1pt, sh.edges.bottom * 1pt)
  let (band-left, band-right) = (_sheet-look.edges.left * 1pt, _sheet-look.edges.right * 1pt)
  let drawing = sh.edges.drawing * 1pt
  let pad = pt(g.pad)
  // The band's module, and the rules that close the caption's and the names' rows.
  let module = _sheet-module
  let caption-rule = band-top + g.rows.caption * module
  let names-rule = caption-rule + g.rows.names * module
  let row-top(i) = names-rule + i * module
  // A word in the middle of the rows between two rules: its box is its capitals' height, so the capitals, not the
  // baseline, stand in the middle.
  let mid(x, y0, y1, it) = place(top + left, dx: x, dy: y0, box(height: y1 - y0, align(horizon, it)))
  let run(it, font: sans, size: g.text, weight: "regular", fill: ink, tracking: 0) = text(font: font,
    size: pt(size), weight: weight, fill: fill, tracking: pt(tracking), top-edge: "cap-height", bottom-edge: "baseline", it)
  let cap(name) = run(upper(name), size: g.head, weight: "bold", tracking: g.headTracking)
  let label(name) = run(upper(name), font: mono, size: g.label, fill: soft, tracking: g.labelTracking)
  let across(x0, x1, y, w, c: ink) = seg((x0, y), (x1, y), w: pt(w), c: c)
  let down(x, y0, w) = seg((x, y0), (x, band-bottom), w: pt(w), c: ink)
  context {
    let col = _sheet-columns()
    let (code, item, kinds, words, gp, gr) = (col.number, col.item, col.kind, col.relation, col.groups.parts, col.groups.relations)
    let mark(it) = run(it, font: mono, size: g.label, weight: "bold")
    let named(kind) = if kind == none { "—" } else { kind }
    let relations = sh.edges.relations * 1pt
    let entries = p.at("relations", default: ())
    if p.schedule.len() > gp * col.rows {
      panic("plates_schedule_over: " + str(p.schedule.len()) + " parts in a schedule of " + str(gp * col.rows))
    }
    if entries.len() > gr * col.rows {
      panic("plates_schedule_over: " + str(entries.len()) + " relations in a schedule of " + str(gr * col.rows))
    }
    // The two schedules' cells ruled at the cell's weight; the drawing block rules its own at the frame's.
    for (x0, x1, w) in ((band-left, relations, g.cell), (relations, drawing, g.cell)) {
      across(x0, x1, band-top, w)
      across(x0, x1, band-bottom, w)
      down(x0, band-top, w)
      down(x1, band-top, w)
    }
    // The two schedules: a caption over a rule, the column names over a rule, then the body's rows, each ruled from
    // the next in the rule's colour; the columns ruled apart from the caption's rule down, and the groups at the
    // middle.
    let schedules = (
      (x0: band-left, x1: relations, caption: s.schedule, names: (s.number, s.item, s.kind),
        columns: (0pt, code, code + item), widths: (code, item, kinds), groups: gp),
      (x0: relations, x1: drawing, caption: s.relations, names: (s.number, s.relation),
        columns: (0pt, code), widths: (code, words), groups: gr),
    )
    for t in schedules {
      let part = (t.x1 - t.x0) / t.groups
      mid(t.x0 + pad, band-top, caption-rule, cap(t.caption))
      across(t.x0, t.x1, caption-rule, g.hair)
      across(t.x0, t.x1, names-rule, g.hair)
      for i in range(1, g.rows.body) { across(t.x0, t.x1, row-top(i), g.hair, c: rule) }
      for k in range(1, t.groups) { down(t.x0 + k * part, caption-rule, g.hair) }
      for x in range(t.groups).map(k => t.x0 + k * part) {
        for (k, dx) in t.columns.enumerate() {
          if k > 0 { down(x + dx, caption-rule, g.hair) }
          let name = label(t.names.at(k))
          if measure(name).width > t.widths.at(k) - 2 * pad { panic("plates_text_wider: " + t.names.at(k)) }
          mid(x + dx + pad, caption-rule, names-rule, name)
        }
      }
    }
    // A schedule's entries fill the first group's rows, then the next group's; a word wider than its column is
    // refused, naming the entry.
    let at(t, i) = {
      let (col, r) = (calc.floor(i / g.rows.body), calc.rem(i, g.rows.body))
      let step = (t.x1 - t.x0) / t.groups
      (x: t.x0 + col * step, y0: row-top(r), y1: row-top(r + 1))
    }
    for (i, row) in p.schedule.enumerate() {
      let c = at(schedules.at(0), i)
      let kind = named(row.kind)
      for (it, name, room) in ((run(row.item), row.code + " " + row.item, item),
        (run(kind), row.code + " " + kind, kinds)) {
        if measure(it).width > room - 2 * pad {
          panic("plates_text_wider: " + name + " (needs " + str((measure(it).width + 2 * pad) / 1pt) + " pt, room " + str(room / 1pt) + " pt)")
        }
      }
      mid(c.x + pad, c.y0, c.y1, mark(row.code))
      mid(c.x + code + pad, c.y0, c.y1, run(row.item))
      mid(c.x + code + item + pad, c.y0, c.y1, run(kind))
    }
    for (i, entry) in entries.enumerate() {
      let c = at(schedules.at(1), i)
      let w = measure(run(entry.label)).width
      if w > words - 2 * pad {
        panic("plates_relations_wider: " + entry.mark + " " + entry.label + " (needs " + str((code + w + 2 * pad) / 1pt) + " pt, room " + str((code + words) / 1pt) + " pt)")
      }
      mid(c.x + pad, c.y0, c.y1, mark(entry.mark))
      mid(c.x + code + pad, c.y0, c.y1, run(entry.label))
    }
  }
  _sheet-drawing(p, band-top)
}

}

/// One page of the edition drawn as a sheet: the figure with its marks, the reading column beside it, and the band of
/// schedules and the drawing block closing the page.
#let _sheet-page(p) = {
  _plate(p)
  _sheet-marks(p)
  _sheet-reading(p)
  _sheet-block(p)
}

/// A page's key beside its figure: its title over one row for each sample the engine drew with the figure's own pen, at
/// the figure's own scale, and what the sample stands for: the kinds drawn so, each with its count, or the line's name.
/// The rows are set by the layout and not by coordinates, so a name that takes two lines moves the rows under it.
#let _samples(p, title, look, width, fill: ink) = {
  let k = 1pt / p.frame.pixelsPerPoint * look.at("scale", default: 1)
  let named(sample) = if "kinds" in sample {
    sample.kinds.map(kind => [#kind.label #h(0.3em)×#h(0.3em)#str(kind.count)]).join(linebreak())
  } else { sample.label }
  let line = 0.72em
  block(width: width, {
    set par(leading: look.pitch * 1pt - look.size * line.em * 1pt, spacing: 0pt, justify: false)
    set text(size: look.size * 1pt, fill: fill, top-edge: line, bottom-edge: "baseline")
    grid(columns: (auto, 1fr), column-gutter: look.gap * 1pt, row-gutter: look.row * 1pt, align: horizon,
      ..if title == none { () } else { (grid.cell(colspan: 2, inset: (bottom: 4pt), text(size: look.titleSize * 1pt, title)),) },
      ..p.samples.map(sample => (
        pdf.artifact(image(bytes(sample.svg), format: "svg", width: sample.width * k, height: sample.height * k)),
        named(sample),
      )).flatten())
  })
}

// A page drawn as the Swiss style (`foot: "swiss"`): a grid poster in four regions, whose edges the tokens derive from the
// page (`regionPage`, src/house.mjs). The head stands under a heavy rule and twelve column ticks: the plate's number in
// the accent, a large bold grotesque title and its question at the left, the view's counts of parts, relations and
// paths as large figures at the right. The side column holds the view's statements, numbered from its top, and the key
// at its foot; the figure fills its region beside them. The foot is a heavy rule over the work and the publisher.
#let _swiss-page(p, r) = {
  let s = _swiss-look
  let sw = p.swiss
  let pt(n) = n * 1pt
  let (body, side) = (_page-look.body, _page-look.side)
  let m = pt(side.left)
  let (across, side-width) = (pt(body.right - side.left), pt(side.right - side.left))
  let zh = r.locale.split("-").first() == "zh"
  let up(it) = if zh { it } else { upper(it) }
  let track(n) = if zh { 0pt } else { n * 1pt }
  let refused(what) = panic("overview_swiss_refused: " + what)
  let set-run(it, size, weight: "regular", fill: ink, tracking: 0pt) = text(size: size, weight: weight, fill: fill,
    tracking: tracking, top-edge: "baseline", bottom-edge: "baseline", it)
  let at(x, y, it) = place(top + left, dx: x, dy: y, it)
  // The grid's ticks and the heavy rule over the title.
  for k in range(s.rule.ticks + 1) {
    let x = if k == s.rule.ticks { across - pt(s.rule.tickLength) } else { k * across / s.rule.ticks }
    at(m + x, pt(s.rule.tickTop), line(length: pt(s.rule.tickLength), angle: 90deg, stroke: pt(s.rule.tickWidth) + mid))
  }
  at(m, pt(s.rule.top), rect(width: across, height: pt(s.rule.height), fill: ink))
  // The head: the title and its question end before the counts begin.
  let counted = m + s.counts.first * across / s.rule.ticks
  let title = set-run(p.title, pt(s.title.size), weight: "bold", tracking: track(-1))
  let question = set-run(p.question, pt(s.title.questionSize))
  context {
    for (it, what) in ((title, "title"), (question, "question")) {
      if m + measure(it).width + 24pt > counted { refused("the " + what + " runs into the counts") }
    }
  }
  at(m, pt(s.title.numberBaseline), set-run(up(p.number), pt(s.title.numberSize), weight: "bold", fill: ochre, tracking: track(1.2)))
  at(m, pt(s.title.baseline), title)
  at(m, pt(s.title.questionBaseline), question)
  let counts = ((sw.counts.parts, sw.counts.labels.parts), (sw.counts.relations, sw.counts.labels.relations), (sw.counts.paths, sw.counts.labels.paths))
  let step = (m + across - counted) / counts.len()
  for (k, (n, label)) in counts.enumerate() {
    let (figure, name) = (set-run(str(n), pt(s.counts.size), weight: "bold", tracking: track(-1)),
      set-run(label, pt(s.counts.labelSize), fill: mid))
    context if calc.max(measure(figure).width, measure(name).width) > step - 8pt { refused("the count of " + label + " is wider than its column") }
    at(counted + k * step, pt(s.title.baseline), figure)
    at(counted + k * step, pt(s.title.questionBaseline), name)
  }
  _plate(p)
  // The side column: the statements over the key.
  let statements = block(width: side-width, {
    set par(leading: pt(s.statements.pitch) - 0.72em, spacing: 0pt, justify: false)
    set text(size: pt(s.statements.size), top-edge: 0.72em, bottom-edge: "baseline")
    grid(columns: (pt(s.statements.indent), 1fr), row-gutter: pt(s.statements.after),
      ..sw.statements.enumerate().map(((k, said)) => (text(weight: "bold", fill: ochre, str(k + 1)), said)).flatten())
  })
  let key = _samples(p, none, s.key, side-width)
  context {
    let (above, below) = (measure(statements).height, measure(key).height)
    if above + below + 24pt > pt(side.bottom - side.top) { refused("the statements and the key do not both fit the side column") }
    at(m, pt(side.top), statements)
    at(m, pt(side.bottom) - below, key)
  }
  // The foot: a heavy rule over a line of facts at the left and the publisher at the right.
  at(m, pt(s.foot.ruleTop), rect(width: across, height: pt(s.foot.ruleHeight), fill: ink))
  let joined(facts) = up(facts.filter(fact => fact != none and fact != "").join("   "))
  let work = set-run(joined((sw.foot.work, sw.foot.revision, sw.foot.date, r.style.label + " " + r.style.name)), pt(s.foot.size), weight: "bold", tracking: track(1.2))
  let publisher = set-run(joined((sw.foot.publisher, sw.foot.license)), pt(s.foot.size), tracking: track(1.2))
  context {
    let (left-w, right-w) = (measure(work).width, measure(publisher).width)
    if left-w + right-w + 24pt > across { refused("the foot's two texts meet") }
    at(m, pt(s.foot.baseline), work)
    at(m + across - right-w, pt(s.foot.baseline), publisher)
  }
}

// The notebook page's dot grid, under everything the page draws.
#let _notebook-dots() = {
  let d = _notebook-look.dot
  rect(width: page-width, height: page-height, stroke: none,
    fill: tiling(size: (d.pitch * 1pt, d.pitch * 1pt))[#place(dx: d.offset * 1pt, dy: d.offset * 1pt, circle(radius: d.radius * 1pt, fill: rgb(d.color)))])
}

// A page drawn as the notebook style (`foot: "notebook"`): dot-grid paper with four regions, whose edges the tokens
// derive from the page (`regionPage`, src/house.mjs). The head holds the title on its highlighter swash, the question
// and, over the side column, the plate's number. The figure fills its region. The side column stands as tall as the
// figure: the view's summary on a taped note at its top, the key at its foot. The foot holds one line of facts.
#let _notebook-page(p, r) = {
  let s = _notebook-look
  let nb = p.notebook
  let pt(n) = n * 1pt
  let (body, side) = (_page-look.body, _page-look.side)
  let (margin, side-width) = (pt(body.left), pt(side.right - side.left))
  let refused(what) = panic("overview_notebook_refused: " + what)
  let run(x, y, it, size, fill: ink) = place(top + left, dx: x, dy: y,
    text(size: size, fill: fill, top-edge: "baseline", bottom-edge: "baseline", it))
  context {
    let wide(it, size) = measure(text(size: size, it)).width
    let room = pt(body.right - body.left)
    let title = wide(p.title, pt(s.title.size))
    if title > room { refused("the title is wider than the figure") }
    if wide(p.question, pt(s.title.questionSize)) > room { refused("the question is wider than the figure") }
    let swash = s.title.swash
    place(top + left, dx: margin - 6pt, dy: pt(s.title.baseline - swash.height), skew(ax: swash.skew * 1deg,
      rect(width: title + 16pt, height: pt(swash.height), stroke: none,
        fill: rgb(swash.fill).transparentize(100% - swash.opacity * 100%))))
  }
  run(margin, pt(s.title.baseline), p.title, pt(s.title.size))
  run(margin, pt(s.title.questionBaseline), p.question, pt(s.title.questionSize), fill: ink.lighten(25%))
  run(pt(side.left), pt(s.title.questionBaseline), nb.plate, pt(s.title.plateSize), fill: ochre)
  _plate(p)
  let note = if nb.note == none { none } else {
    box(width: side-width, fill: rgb(s.note.fill),
      inset: (x: pt(s.note.padX), top: pt(s.note.padTop), bottom: pt(s.note.padBottom)), {
        set par(leading: pt(s.note.pitch), spacing: 0pt, justify: false)
        set text(size: pt(s.note.size), top-edge: "baseline", bottom-edge: "baseline")
        nb.note
      })
  }
  let key = _samples(p, nb.key, s.key, side-width)
  context {
    let (above, below) = (if note == none { 0pt } else { measure(note).height }, measure(key).height)
    if above + below + 24pt > pt(side.bottom - side.top) { refused("the summary's note and the key do not both fit the side column") }
    place(top + left, dx: pt(side.left), dy: pt(side.bottom) - below, key)
  }
  if note != none {
    let tape = s.note.tape
    place(top + left, dx: pt(side.left), dy: pt(side.top), rotate(s.note.rotate * 1deg, origin: center, note))
    place(top + left, dx: pt((side.left + side.right - tape.width) / 2), dy: pt(side.top - tape.height / 2),
      rotate(tape.rotate * 1deg, origin: center, rect(width: pt(tape.width), height: pt(tape.height), stroke: none,
        fill: rgb(tape.fill).transparentize(100% - tape.opacity * 100%))))
  }
  let facts = (nb.foot.work, nb.foot.revision, nb.foot.date, nb.foot.publisher, nb.foot.license, r.style.label + " " + r.style.name)
  let foot = text(size: pt(s.foot.size), facts.filter(fact => fact != none and fact != "").join(" · "))
  context if measure(foot).width > page-width - 2 * margin { refused("the foot is wider than the page") }
  run(margin, pt(s.foot.baseline), foot, pt(s.foot.size), fill: ink.lighten(35%))
}

// A page drawn as the terminal style (`foot: "terminal"`): a dark console whose measures its page states
// (`page.terminal`). A double-ruled frame surrounds the page; the head holds the line of the work's facts and the
// plate's place, the title in capitals, its question and the summary; the figure stands on a dotted ground within a
// dashed edge; the side column lists the paths of the parts the figure draws under the revision and closes with the
// key; and an inverted status bar at the foot carries the plate's place, the counts, the hub's square and the licence.
#let _terminal-page(p, r) = {
  let s = _terminal-look
  let tm = p.terminal
  let pt(n) = n * 1pt
  let (body, side) = (_page-look.body, _page-look.side)
  let zh = r.locale.split("-").first() == "zh"
  let up(it) = if zh { it } else { upper(it) }
  let track(n) = if zh { 0pt } else { n * 1pt }
  let refused(what) = panic("overview_terminal_refused: " + what)
  let dim = green
  let set-run(it, size, weight: "regular", fill: ink, tracking: 0pt) = text(size: size, weight: weight, fill: fill,
    tracking: tracking, top-edge: "baseline", bottom-edge: "baseline", it)
  let at(x, y, it) = place(top + left, dx: x, dy: y, it)
  let room = pt(body.right - body.left)
  // The double-ruled frame around the page.
  let f = s.frame
  for edge in (f.outer, f.inner) {
    place(top + left, dx: pt(edge), dy: pt(edge), rect(width: page-width - 2 * pt(edge), height: page-height - 2 * pt(edge),
      stroke: pt(f.weight) + rgb(f.color)))
  }
  // The head: the work's facts and the plate's place over a title in capitals, its question and the summary.
  let hd = s.head
  let meta = set-run(up(tm.meta), pt(hd.metaSize), fill: dim, tracking: track(1))
  let placed = set-run(up(tm.plate), pt(hd.metaSize), fill: ochre, tracking: track(1))
  context {
    if measure(meta).width + measure(placed).width + 24pt > pt(side.right) - pt(body.left) {
      refused("the facts line runs into the plate's place")
    }
    at(pt(body.left), pt(hd.metaBaseline), meta)
    at(pt(side.right) - measure(placed).width, pt(hd.metaBaseline), placed)
  }
  let title = set-run(up(p.title), pt(hd.titleSize), weight: "bold", tracking: track(1))
  context if measure(title).width > page-width - 2 * pt(body.left) { refused("the title is wider than the head") }
  at(pt(body.left), pt(hd.titleBaseline), title)
  let flowed(it, size, pitch, fill) = block(width: room, {
    set par(leading: pt(pitch), spacing: 0pt, justify: false)
    set text(size: pt(size), fill: fill, top-edge: "baseline", bottom-edge: "baseline")
    it
  })
  let question = flowed(p.question, hd.questionSize, hd.questionPitch, dim)
  context {
    if pt(hd.questionBaseline) + measure(question).height + 6pt > pt(body.top) - pt(s.ground.outset) {
      refused("the question runs into the figure")
    }
    at(pt(body.left), pt(hd.questionBaseline), question)
  }
  // The package ground: the dotted ground within the dashed edge around the figure, and the tag naming the work.
  let g = s.ground
  let ground-left = pt(body.left) - pt(g.outset)
  let ground-top = pt(body.top) - pt(g.outset)
  let ground-width = pt(body.right - body.left) + 2 * pt(g.outset)
  let ground-height = pt(body.bottom - body.top) + 2 * pt(g.outset)
  place(top + left, dx: ground-left, dy: ground-top, rect(width: ground-width, height: ground-height, stroke: none,
    fill: tiling(size: (g.dot.pitch * 1pt, g.dot.pitch * 1pt))[#place(dx: g.dot.offset * 1pt, dy: g.dot.offset * 1pt, circle(radius: g.dot.radius * 1pt, fill: rgb(g.dot.color)))]))
  place(top + left, dx: ground-left, dy: ground-top, rect(width: ground-width, height: ground-height,
    stroke: (paint: rgb(g.color), thickness: pt(g.weight), dash: (g.dash.at(0) * 1pt, g.dash.at(1) * 1pt))))
  at(ground-left + pt(g.tag.dx), ground-top + pt(g.tag.dy), set-run("[ " + tm.tag + " ]", pt(g.tag.size), fill: dim))
  _plate(p)
  // The side column: the view's summary at its head, the paths of the parts the figure draws under the revision, the
  // key at the foot.
  let sd = s.side
  let side-left = pt(side.left)
  let side-width = pt(side.right - side.left)
  let summary = if p.summary == none { none } else {
    block(width: side-width, {
      set par(leading: pt(sd.summary.pitch), spacing: 0pt, justify: true)
      set text(size: pt(sd.summary.size), fill: ink)
      p.summary
    })
  }
  let key = _samples(p, none, sd.key, side-width)
  context {
    let above = if summary == none { 0pt } else { measure(summary).height + pt(sd.summary.after) }
    if summary != none { place(top + left, dx: side-left, dy: pt(side.top), summary) }
    at(side-left, pt(side.top) + above + pt(sd.headingOffset), set-run(up(tm.sources), pt(sd.headingSize), fill: ochre, tracking: track(1)))
    let row-base(k) = pt(side.top) + above + pt(sd.firstRow) + k * pt(sd.rowPitch)
    for (k, row) in tm.paths.enumerate() {
      let y = row-base(k)
      let name = set-run([#text(fill: dim, row.number)#h(4pt)#up(row.name)], pt(sd.nameSize), weight: "bold", tracking: track(0.5))
      if measure(name).width > side-width { refused("a part's name is wider than the side column") }
      at(side-left, y, name)
      let path = set-run(row.paths, pt(sd.pathSize), fill: dim, tracking: track(0.2))
      if measure(path).width > side-width - pt(sd.pathIndent) { refused("a path is wider than the side column") }
      at(side-left + pt(sd.pathIndent), y + pt(sd.pathOffset), path)
    }
    let below = measure(key).height
    let last = if tm.paths.len() == 0 { pt(side.top) + above + pt(sd.headingOffset) } else { row-base(tm.paths.len() - 1) + pt(sd.pathOffset) }
    if last + 14pt + below > pt(side.bottom) { refused("the paths list and the key do not both fit the side column") }
    place(top + left, dx: side-left, dy: pt(side.bottom) - below, key)
  }
  // The status bar: the plate's place, the counts, the hub's square and the licence, on the ink's field.
  let st = s.status
  let bar-width = pt(st.width)
  let bar-left = (page-width - bar-width) / 2
  let bar-top = pt(body.bottom) + pt(st.gap)
  place(top + left, dx: bar-left, dy: bar-top, rect(width: bar-width, height: pt(st.height), fill: ink, stroke: none))
  let c = tm.counts
  let pieces = (
    [#up(tm.plate)],
    [#str(c.parts) #h(0.3em) #up(c.labels.parts)],
    [#str(c.relations) #h(0.3em) #up(c.labels.relations)],
    [#str(c.paths) #h(0.3em) #up(c.labels.paths)],
  )
  if tm.hub != none { pieces.push([#text(fill: rgb(st.square))[■] #h(0.3em) #up(tm.hub)]) }
  pieces.push([#up(r.style.label) #h(0.3em) #r.style.name])
  if tm.foot.license != none { pieces.push([#tm.foot.license]) }
  let content = pieces.join("  │  ")
  let bar = text(size: pt(st.size), weight: "bold", fill: paper, tracking: track(0.8), top-edge: "baseline", bottom-edge: "baseline", content)
  context {
    if measure(bar).width > bar-width - 2 * pt(st.pad) { refused("the status bar is wider than its field") }
    place(top + left, dx: bar-left + pt(st.pad), dy: bar-top + pt(st.baseline), bar)
  }
}

/// The two halves of a page of rows, the gap between them, and the four columns the facts under the index stand at.
#let _gap = 56pt
#let _half = (page-width - 2 * margin - _gap) / 2
#let _quarter = (_half - _gap) / 2

/// A plate's number as the contents and the index set it: one size, face and colour in both, so that a number read
/// in the index is the number found in the contents.
#let _number = (size: "head", font: serif, fill: green)

/// The height of a page's body, between the rule under its head and the rule over its key.
#let _body = _frame.body-bottom - _e.bodyTop * 1pt
/// Whether a height fits a page's body, a hundredth of a point of rounding allowed.
#let _fits(height) = height <= _body + 0.01pt
/// From a row's number to its title.
#let _indent = 56pt
/// Where a row's title stands below the row's rule, so that the title and its question stand in the row's middle.
#let _row-base(pitch) = pitch / 2 - 2pt

/// A note of the contents' first page: a summary's prose across the half. The house's measure does not bind it: a
/// note that stopped short of the half's edge left the half without an edge.
#let _note(body) = {
  // A monospaced style wraps the front notes into more lines than the half holds; it states their pitch
  // (`page.terminal.front.pitch`) so the four blocks still fit beside the rows.
  let front = if _terminal-look == none { none } else { _terminal-look.at("front", default: none) }
  prose(_half, body, .._summary, pitch: if front == none { _summary.pitch } else { front.pitch * 1pt }, fill: soft,
    bound: false)
}

/// The blocks of the left half of the contents' first page, each with what stands on its first baseline, how far
/// below that its body begins, its body, and where it leads: the overview's own entry, headed by its name as the
/// notes are and printing no number, since a number in a plate's form claims a plate, its body the claim the
/// model states and the whole a link to its page; then the scope, the limits and the reading note, in which the
/// page's name is one word that no line breaks.
#let _front-blocks(r) = {
  let words = r.words
  let flow(body) = block(width: _half, spacing: 0pt, { set block(spacing: 0pt); body })
  // A label is tracked capitals, as `_caps` sets them, and is recorded with its words: the tracking is set about
  // the text, where `_caps` would hand the record a styled text it cannot read.
  let head(name) = { set text(tracking: _tracking); tx(0pt, 0pt, upper(name), size: "small", weight: "semibold", fill: soft) }
  let note(name, body) = (head: head(name), lead-in: 32pt, body: flow(body), to: none)
  let blocks = ()
  if r.front != none {
    blocks.push((
      head: head(r.front.title),
      lead-in: 48pt,
      body: flow({
        if r.front.claim != none {
          block(width: _half, spacing: 0pt, {
            set par(leading: 42pt, spacing: 0pt, justify: false)
            text(font: display, weight: _title-weight, size: sizes.title, fill: ink, top-edge: "baseline", bottom-edge: "baseline", r.front.claim)
          })
        }
      }),
      to: label(r.front.key),
    ))
  }
  if r.scope != none { blocks.push(note(words.scope, _note(r.scope))) }
  if r.limits.len() > 0 { blocks.push(note(words.limits, r.limits.map(_note).join(v(40pt)))) }
  let reading = words.readingNote
  blocks.push(note(words.reading, _note(reading.before + [#box(reading.name)<archpub-page-name>] + reading.after)))
  blocks
}

/// Where the blocks of the left half stand: for each its top, and how far below its rule its first words stand.
/// `inner` is each block's height below its first baseline. Where they fit, each begins on one of the lines a
/// half's rows stand on, its first words on the baseline of a row's title, and the lines left over go to the blocks
/// in turn; where they need more lines than a half has, each begins on a line or half a line; and where they fit
/// neither way, they share the height that is left equally, each closer under its rule, the first still on the
/// baseline of the row beside it where the height holds that. Blocks taller than the body are refused, since text
/// is never shrunk.
#let _front-places(inner, rows) = {
  let pitch = _body / rows
  let (first, base, close) = (_e.bodyTop * 1pt, _row-base(pitch), 30pt)
  for parts in (1, 2) {
    let (step, steps) = (pitch / parts, rows * parts)
    let needs = inner.map(h => calc.ceil((base + h) / step))
    if needs.sum() <= steps {
      let spare = steps - needs.sum()
      let (at, tops) = (0, ())
      for (i, n) in needs.enumerate() {
        tops.push(first + at * step)
        at += n + calc.quo(spare, inner.len()) + (if i < calc.rem(spare, inner.len()) { 1 } else { 0 })
      }
      return (tops: tops, bases: inner.map(_ => base))
    }
  }
  let bases = range(inner.len()).map(i => if i == 0 { base } else { close })
  if not _fits(inner.zip(bases).map(((h, b)) => h + b).sum()) { bases = inner.map(_ => close) }
  let heights = inner.zip(bases).map(((h, b)) => h + b)
  // A face wider than the house's sets the notes longer: the close then stands nearer its rule, down to the floor
  // that keeps a label clear of the rule above it.
  if not _fits(heights.sum()) {
    let nearer = (heights.sum() - _body) / inner.len()
    if close - nearer < 16pt {
      panic("plates_front_too_long: the overview's entry, the scope, the limits and the reading note are "
        + str(calc.ceil(heights.sum().pt())) + " points tall, and the page holds " + str(_body.pt()))
    }
    bases = bases.map(b => b - nearer)
    heights = inner.zip(bases).map(((h, b)) => h + b)
  }
  let gap = (_body - heights.sum()) / inner.len()
  let (y, tops) = (first, ())
  for h in heights {
    tops.push(y)
    y += h + gap
  }
  (tops: tops, bases: bases)
}

/// The left half of the contents' first page, beside `rows` rows a half: its blocks where `_front-places` stands
/// them, each under a rule across the half.
#let _front(r, rows) = context {
  let blocks = _front-blocks(r)
  let inner = blocks.map(x => x.lead-in + measure(x.body).height + 16pt)
  let at = _front-places(inner, rows)
  for (i, x) in blocks.enumerate() {
    let b = at.bases.at(i)
    let set-it = box(width: _half, height: b + inner.at(i), {
      [#line(length: _half, stroke: _line.rule + rule) <archpub-front-rule>]
      place(top + left, dy: b, x.head)
      place(top + left, dy: b + x.lead-in, x.body)
    })
    place(top + left, dx: margin, dy: at.tops.at(i), if x.to == none { set-it } else { link(x.to, set-it) })
  }
}

/// The halves a list takes: `items` in order, each `tall(item)` high, from the top of each half, and the next half
/// where one has no room left; `taken` halves of the first page hold something else. Nothing is shared out or
/// opened up to fill a half, so the last may hold one item. Returns the pages, each its two halves at most; a half
/// is its items, each with how far below the half's top it stands, and where the half ends, or none for a half
/// that is taken.
#let _halves(items, tall, taken: 0) = {
  let halves = range(taken).map(_ => none)
  let (current, used) = ((), 0pt)
  for item in items {
    let height = tall(item)
    if current.len() > 0 and not _fits(used + height) {
      halves.push((items: current, end: used))
      (current, used) = ((), 0pt)
    }
    current.push((item: item, y: used))
    used += height
  }
  halves.push((items: current, end: used))
  halves.chunks(2)
}

/// A list on its pages, as `_halves` shares its items out: each page under the title and the lead; over each item
/// a rule, a half's first the weight of a page's rule and the others `between`; `draw(item, x, y)` setting the
/// item's words; and a rule under the last item of each half. Between two pages stands the foot of the first; the
/// caller sets the foot of the last.
#let _list(title, lead, pages, draw, between: _line.rule) = {
  for (n, halves) in pages.enumerate() {
    if n > 0 {
      // The foot is set before the break: set after it, it would stand on the continued page alone. A sheet draws
      // no foot line: its zone frame's band runs where the line would stand.
      if _foot-look != "sheet" { plates-foot() }
      pagebreak()
    }
    _head(none, title, lead: lead)
    for (side, half) in halves.enumerate() {
      if half == none or half.items.len() == 0 { continue }
      let (x, y) = (margin + side * (_half + _gap), _e.bodyTop * 1pt)
      for (i, at) in half.items.enumerate() {
        seg((x, y + at.y), (x + _half, y + at.y), w: if i == 0 { _line.rule } else { between }, c: rule)
        draw(at.item, x, y + at.y)
      }
      place(top + left, dx: x, dy: y + half.end, [#line(length: _half, stroke: between + rule) <archpub-list-end>])
    }
  }
}

/// The contents: one row a plate, its number, title and question, the whole row a link to it; the row names no
/// page, since the row is the link and a plate's number is what the index cites. The first page sets the rows in
/// its right half, beside the overview's entry and the notes; a further page sets them in both halves. A half takes
/// the house's `contentsRows` at most, and a row is that share of the body high on every page of the plates. Where
/// the contents take more than one page, each page says how many plates there are.
#let _contents(r) = {
  let pitch = _body / _e.contentsRows
  // The plates' rows, then the repository section's four questions in the order the pages stand.
  let carriers = r.at("carrierOrder", default: ()).map(k => r.carriers.at(k))
  let rows = r.plates + carriers
  let pages = _halves(rows, _ => pitch, taken: 1)
  _front(r, _e.contentsRows)
  _list(r.words.contents, if pages.len() > 1 { r.words.plateCount }, pages, (plate, x, y) => {
    let b = _row-base(pitch)
    // A style's face wider than the house's may set a question past the half: it then stands closer under its
    // title at a tighter pitch. The grid poster refuses a row whose question still runs past it; the other styles
    // keep building a plate whose question is very long, as they always have.
    context {
      // A repository row's number names its section and is wider than a plate's number: the title moves over to
      // clear it, and the question keeps the room that is left.
      let indent = calc.max(_indent, measure(text(size: _size(_number.size), font: _number.font, fill: _number.fill, plate.number)).width + 12pt)
      let room = _half - indent
      let s = _size("text")
      let plain = text(.._style(s, sans, "regular", soft, "normal"), plate.question)
      let wraps = measure(plain).width > room + 0.01pt
      let gap = if wraps { 16pt } else { 22pt }
      let line = if wraps { 14pt } else { _text.pitch }
      if wraps and _swiss-look != none {
        // The question's box as `tx` sets it: with the baseline edges its height is the last line's baseline and
        // descent below the first, which must stay above the row's foot.
        let tall = measure(block(width: room, {
          set par(leading: line, spacing: 0pt, justify: false)
          set text(size: s, font: sans, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
          plate.question
        })).height
        if b + gap + tall > pitch + 0.01pt {
          panic("plates_contents_too_long: " + plate.question)
        }
      }
      place(top + left, dx: x, dy: y, link(label(plate.key), box(width: _half, height: pitch, {
        tx(0pt, b, plate.number, .._number)
        tx(indent, b, plate.title, size: "head", font: serif)
        tx(indent, b + gap, plate.question, fill: soft, w: room, pitch: line)
      })))
    }
  })
}

/// The index: every part once, in the order the record gives, as a short paragraph, which a part's name on a plate
/// links to. Its first line is the part's name, its kind and the numbers of the plates that draw it, each a link, set
/// as the contents set a plate's number, a part on more plates than stand beside its name in lines of equal length,
/// 24 points apart; a part with nothing more takes one line, a twentieth of the body high, as before. Under it, in a
/// column after the terms, at the text's pitch: each detail the model states; the parts it reaches (→) and those
/// that reach it (←), each by the relation's label and the other part's name, a link to that part's paragraph; and
/// the paths it claims, each a link to the source at the pin, broken inside only where it is wider than the column,
/// after a slash. A half takes paragraphs whole, in order, none opened up; a paragraph taller than a page's body is
/// refused.
#let _index(r) = context {
  let (pitch, more, line) = (_body / _e.indexRows, 24pt, _text.pitch)
  let cell = measure(text(font: _number.font, size: sizes.at(_number.size), "00")).width + 10pt
  let plain = _style(_size("text"), sans, "regular", ink, "normal")
  let small = _style(_size("small"), sans, "regular", soft, "normal")
  let named = r.index.map(part => part.details.map(d => d.name)).flatten()
  let term = calc.min(_half / 4, named.fold(16pt, (w, n) =>
    calc.max(w, measure(text(size: sizes.text, weight: "semibold", n)).width)) + 14pt)
  let w = _half - term
  // A detail is prose, justified where it wraps, as every text of more than one line; relations are runs of names,
  // set flush left. Each row is as tall as the taller of its text and its term, each measured as it is set: a long
  // detail's name wraps in its column.
  let term-style(t) = _style(_size("text"), sans, if t in ("→", "←") { "regular" } else { "semibold" },
    if t in ("→", "←") { soft } else { ink }, "normal")
  let tall(row) = calc.max(measure(wrapped(row.body, w, row.style, spread: row.spread)).height,
    if row.term == none { 0pt } else { measure(wrapped(row.term, term - 14pt, term-style(row.term))).height })
  // The other part's name is a link, set in the colour of a plate's number, which is one too.
  let related(list) = list.map(one => [#text(fill: soft, one.label) #link(label(one.key),
    text(fill: _number.fill, one.other))]).join("  ·  ")
  let items = r.index.map(part => {
    let name = measure(text(font: sans, size: sizes.head, part.label)).width
    let kind = if part.kind == none { 0pt } else {
      measure(text(size: sizes.small, tracking: _tracking, upper(part.kind))).width + 14pt
    }
    let room = calc.max(2, calc.floor((_half - name - kind - 28pt) / cell))
    let lines = calc.max(1, calc.ceil(part.plates.len() / room))
    let rows = ()
    for d in part.details { rows.push((term: d.name, body: d.text, style: plain, spread: true)) }
    if part.out.len() > 0 { rows.push((term: "→", body: related(part.out), style: plain, spread: false)) }
    if part.at("in").len() > 0 {
      rows.push((term: "←", body: related(part.at("in")), style: plain, spread: false))
    }
    let first = pitch / 2 + 6pt
    let b = first + (lines - 1) * more + line + 4pt
    let placed = ()
    for row in rows {
      placed.push((..row, b: b))
      b += tall(row) + line
    }
    (key: part.key, label: part.label, kind: part.kind, name: name, first: first,
      rows: part.plates.chunks(calc.max(1, calc.ceil(part.plates.len() / lines))), lines: placed,
      tall: if placed.len() == 0 { pitch } else { b - line + pitch / 2 - 6pt })
  })
  if items.any(item => not _fits(item.tall)) {
    panic("plates_index_too_long: a part's paragraph is taller than a page's body")
  }
  _list(r.words.index, r.words.indexLead, _halves(items, item => item.tall), (item, x, y) => {
    let base = y + item.first
    place(top + left, dx: x, dy: y, [#metadata(item.key) #label(item.key)])
    tx(x, base, item.label, size: "head")
    // The kind in capitals as the house sets a label, its text recorded as set.
    if item.kind != none {
      set text(tracking: _tracking)
      tx(x + item.name + 14pt, base, upper(item.kind), size: "small", fill: soft)
    }
    for (j, row) in item.rows.enumerate() {
      for (k, plate) in row.rev().enumerate() {
        txr(x + _half - k * cell, base + j * more, cell, link(label(plate.key), plate.number), .._number)
      }
    }
    for row in item.lines {
      if row.term != none {
        let style = term-style(row.term)
        tx(x, y + row.b, row.term, weight: style.weight, fill: style.fill, w: term - 14pt)
      }
      tx(x + term, y + row.b, row.body, w: w, size: if row.style == small { "small" } else { "text" },
        fill: if row.style == small { soft } else { ink }, spread: row.spread)
    }
  }, between: _line.hair)
}

// The scripts Typst may break between, one character to the next.
#let _script = regex("[\\p{Han}\\p{Hiragana}\\p{Katakana}\\p{Hangul}]")
// A character the class may break before: a Han, Kana or Hangul letter, not a small kana or a punctuation mark.
#let _name-no-start = regex("[っゃゅょゎゕゖぁぃぅぇぉァィゥェォッャュョヮヵヶｧｨｩｪｫｬｭｮｯ\\u{31F0}-\\u{31FF}\\u{00A0}\\u{2007}\\u{200D}\\u{2011}\\u{202F}\\u{2060}\\u{FEFF}\\p{P}\\p{S}\\p{Lm}]")
#let _name-breaks-after = regex("[\\u{002D}\\u{2010}\\u{2012}\\u{2013}\\u{2014}\\u{2015}]")
#let _name-glue = regex("[\\u{00A0}\\u{2007}\\u{200D}\\u{2011}\\u{202F}\\u{2060}\\u{FEFF}]")
// Opening punctuation and quotation marks: the class never breaks between them and what follows, spaces
// included; a quotation mark, opening or closing, holds what follows it whole.
#let _name-opens = regex("[\\p{Ps}\\p{Pi}]")
#let _name-holds = regex("[\\p{Ps}\\p{Pi}\\p{Pf}\"']")
#let _name-digit = regex("[0-9]")
#let _name-may-break(c) = c.match(_script) != none and c.match(_name-no-start) == none
// The pieces of a part's name the class does not break: it breaks at a space or an ideographic space (but not
// right after opening punctuation), after a hyphen (not a non-breaking one) or a slash only when what follows is
// a letter that is neither a digit, nor a no-start character nor glue, before a breakable script letter and after
// one before a letter; a run of small kana, prolonged sound marks, punctuation, quotation marks or glue
// characters stays whole.
// shortcut: the pieces approximate Typst's line breaking (UAX #14) for part names; a break the class does not
// model may let a pathological name overflow its column, so another script or breaker needs this revisited.
#let _name-pieces(label) = {
  let chars = label.clusters()
  let out = ()
  let cur = ""
  // Whether the piece being built ends in opening punctuation, or in its spaces: the class breaks neither.
  let hold = false
  for (i, c) in chars.enumerate() {
    let prev = if i > 0 { chars.at(i - 1) } else { "" }
    let next-char = if i + 1 < chars.len() { chars.at(i + 1) } else { "" }
    if c == " " or c == "\u{3000}" {
      if cur != "" and hold { cur += c } else if cur != "" { out.push(cur); cur = "" }
    } else if c == "\u{200B}" {
      cur += c
      out.push(cur)
      cur = ""
      hold = false
    } else if c.match(_name-breaks-after) != none or c == "/" {
      cur += c
      hold = false
      if next-char != "" and next-char.match(_name-digit) == none and next-char.match(_name-no-start) == none {
        out.push(cur)
        cur = ""
      }
    } else if cur != "" and prev.match(_name-glue) == none and prev.match(_name-holds) == none and not hold and (_name-may-break(c) or (_name-may-break(prev) and c.match(_name-no-start) == none)) {
      out.push(cur)
      cur = c
      hold = c.match(_name-opens) != none
    } else {
      cur += c
      hold = c.match(_name-opens) != none
    }
  }
  if cur != "" { out.push(cur) }
  out
}

/// The lines of a cover title that holds Han, Kana or Hangul and is wider than its column, or none for a title that
/// fits or is in another script, which breaks at its spaces. Typst may break CJK text between any two characters, so it
/// would leave one alone on the last line: the title breaks instead at the space whose two lines both fit and whose
/// wider line is narrowest, or else fills lines of its width divided by the lines it needs, plus half an em.
#let _cover-lines(title, width, size, set-it) = {
  let wide(s) = measure(set-it(s)).width
  if title.find(_script) == none or wide(title) <= width { return none }
  let parts = title.split(" ")
  let best = none
  for i in range(1, parts.len()) {
    let (a, b) = (parts.slice(0, i).join(" "), parts.slice(i).join(" "))
    let wider = calc.max(wide(a).pt(), wide(b).pt())
    if wide(a) <= width and wide(b) <= width and (best == none or wider < best.at(0)) { best = (wider, (a, b)) }
  }
  if best != none { return best.at(1) }
  let target = wide(title) / calc.ceil(wide(title) / width) + size / 2
  let lines = ()
  let line = ""
  for c in title.clusters() {
    if line != "" and wide(line + c) > target {
      lines.push(line.trim())
      line = c.trim()
    } else { line += c }
  }
  lines + (line.trim(),)
}

/// The reading page: the plates' marks taught once. At the top left one real part of the work, the specimen, drawn
/// as a plate draws a part and enlarged by one zoom for its shapes and its text alike, each of its regions named in
/// the paper beside it, level with the region, so that no line has to cross the part; at the top right the kinds of
/// the parts the plates show. Below, the groups of rows side by side on one grid: a part, its strip where the
/// plates draw strips, and lines and grounds; each row is a region's name or a mark's sample drawn as a plate draws it, with one sentence. The
/// specimen is a figure with an alternative text; every sample and tick is an artifact. A sentence that takes more
/// than two lines at the page's pitch is refused, since text is never shrunk.
#let _reading-page(g) = {
  let body-right = page-width - margin
  // A monospaced style sets each sentence in a face about a quarter wider; it states its reading page's gaps and
  // sentence size (`page.terminal.reading`) so that a sentence still stands in the two lines its row holds.
  let reading = if _terminal-look == none { none } else { _terminal-look.at("reading", default: none) }
  let set-row = text.with(size: if reading == none { sizes.text } else { reading.size * 1pt }, fill: ink,
    top-edge: "baseline", bottom-edge: "baseline")
  // A label is tracked capitals, as `_caps` sets them, and is recorded with its words: the tracking is set about the
  // text, where `_caps` would hand the record a styled text it cannot read.
  let heading(x, b, body) = {
    set text(tracking: _tracking)
    tx(x, b, upper(body), size: "small", weight: "semibold", fill: soft)
  }
  _head(none, g.title, lead: g.lead)
  // The kinds the plates show, at the top right: a heading, then each kind's icon, label and number of parts, in
  // columns of equal width, rows 24 points apart, in the model's order down each column.
  let (kinds-left, kinds-top, kinds-row) = (1048pt, 142pt, 24pt)
  heading(kinds-left, kinds-top, g.kindsHeading)
  let columns = if g.kinds.len() > 16 { 3 } else { 2 }
  let deep = calc.max(1, calc.ceil(g.kinds.len() / columns))
  let column-width = (body-right - kinds-left) / columns
  let kinds-bottom = kinds-top + 36pt + (deep - 1) * kinds-row
  // The rows of the groups stand 72 points apart at most and never closer than 30 points, the height a
  // two-line sentence's glyphs need; the specimen shrinks as far as the rows demand, and a page whose kinds and
  // rows leave no room for it is refused.
  let (between, apart, least-pitch) = if reading == none { (12pt, 40pt, 30pt) } else {
    (reading.between * 1pt, reading.apart * 1pt, 30pt)
  }
  let deepest = calc.max(1, ..g.groups.map(group => group.rows.len()))
  let rows-room = _frame.body-bottom - 30pt - 76pt - 44pt - (deepest - 1) * least-pitch
  // The specimen, centred in its zone at the largest zoom, 1.8 at most, at which its card is at most 600 points
  // wide and 260 points tall and leaves the rows their room.
  let (zone-left, zone-right, card-top, gloss) = (margin, 1000pt, 172pt, 16pt)
  let card = g.specimen.card
  if calc.max(card-top, kinds-bottom) > rows-room {
    panic("plates_reading_page_too_long: the kinds and the rows leave no room for the specimen")
  }
  let zoom = calc.min(1.8, 600pt / (card.width * _k), 260pt / (card.height * _k),
    (rows-room - card-top) / (card.height * _k))
  let s = _k * zoom
  let (cw, ch) = (card.width * s, card.height * s)
  let cx = (zone-left + zone-right - cw) / 2
  let (ox, oy) = (cx - card.x * s, card-top - card.y * s)
  place(top + left, dx: ox, dy: oy, figure(alt: g.specimen.alt, box(width: g.specimen.width * s, height: g.specimen.height * s, {
    place(top + left, pdf.artifact(image(bytes(read(g.specimen.file)), format: "svg",
      width: g.specimen.width * s, height: g.specimen.height * s)))
    for r in g.specimen.runs {
      let set-run = text.with(font: if r.at("face", default: "sans") == "mono" { mono } else { sans },
        size: r.size * s, weight: if r.weight >= 600 { "semibold" } else { "regular" },
        style: if r.at("italic", default: false) { "italic" } else { "normal" },
        fill: rgb(r.color), top-edge: "baseline", bottom-edge: "baseline")
      place(top + left, dx: r.x * s, dy: r.baseline * s,
        if r.at("measure", default: none) != none { _spread(set-run(r.text), r.measure * s, r.text) } else { set-run(r.text) })
      context if r.at("measure", default: none) == none and measure(set-run(r.text)).width > r.width * s + 0.5pt * zoom { panic("plates_text_wider: " + r.text) }
      // The part's name leads to its paragraph in the index, as a plate's name does.
      if "component" in r and g.specimen.link != none {
        place(top + left, dx: r.x * s, dy: (r.baseline - r.size) * s,
          link(label(g.specimen.link), box(width: r.width * s, height: r.size * 1.3 * s)))
      }
    }
    let d = g.specimen.disc
    if d != none { _numbered(d, g.specimen.runs, (radius: d.radius * s / 1pt, size: d.size * s / 1pt), s, 0pt, 0pt) }
  })))
  // A region's label stands in the paper beside the card, level with the region's middle: at the left of a region
  // that begins in the card's left half, ending one gloss from the card and from the region, and at the right of any
  // other. The bar, which runs down the card's whole side, is named under its foot, from a tick that begins at the card.
  for label in g.labels {
    let (x, y, w, h) = (ox + label.box.x * s, oy + label.box.y * s, label.box.width * s, label.box.height * s)
    if label.id == "bar" {
      let foot = card-top + ch
      tx(cx, foot + 14pt + 0.72 * sizes.text, label.label, weight: "semibold")
      place(top + left, pdf.artifact(line(start: (x + w / 2, foot + 1pt), end: (x + w / 2, foot + 10pt), stroke: _line.fact + rule)))
    } else {
      let b = y + h / 2 + 0.36 * sizes.text
      if x - cx < cw / 2 { txr(calc.min(cx, x) - gloss, b, 200pt, label.label, weight: "semibold") } else {
        tx(cx + cw + gloss, b, label.label, weight: "semibold")
      }
    }
  }
  for (i, kind) in g.kinds.enumerate() {
    let x = kinds-left + calc.floor(i / deep) * column-width
    let b = kinds-top + 36pt + calc.rem(i, deep) * kinds-row
    let mark = "artwork" in kind
    if mark { place(top + left, dx: x, dy: b, block(set-row(_mark(kind)))) }
    place(top + left, dx: if mark { x + 13pt + 7pt } else { x }, dy: b, block({
      set-row(kind.label)
      h(8pt)
      text(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline", kind.count)
    }))
  }
  // The groups, side by side on one grid: every group's rows stand at the same heights. In a group the
  // labels or samples end at one edge and the sentences begin at one, 12 points on; the column of labels or
  // samples is as wide as the group's widest, so no group stands behind empty paper, and the columns of
  // sentences share what the body leaves, 40 points apart. The groups begin 76 points under the taller of the
  // specimen and the kinds, and their rows stand 72 points apart at most, so the page is not parted by a band of
  // paper wider than the one between two rows.
  let groups-top = calc.max(card-top + ch, kinds-bottom) + 76pt
  let first-row = groups-top + 44pt
  let pitch = calc.min(72pt, (_frame.body-bottom - 30pt - first-row) / calc.max(1, deepest - 1))
  let what(row) = if "shape" in row { _sample(row) } else { set-row(text(weight: "semibold", row.label)) }
  context {
    let widths = g.groups.map(group => calc.max(0pt, ..group.rows.map(row => measure(what(row)).width)))
    let count = g.groups.len()
    let sentence-width = (body-right - margin - widths.sum(default: 0pt) - count * between - (count - 1) * apart) / count
    let gx = margin
    for (index, group) in g.groups.enumerate() {
      let w = widths.at(index)
      heading(gx + w + between, groups-top, group.heading)
      for (i, row) in group.rows.enumerate() {
        let b = first-row + i * pitch
        let sentence = box(width: sentence-width, { set par(leading: _text.pitch, spacing: _text.pitch); set-row(row.text) })
        if measure(sentence).height > _text.pitch + 0.5pt { panic("plates_reading_page_too_long: " + row.text) }
        if "shape" in row {
          place(top + left, dx: gx + w - measure(_sample(row)).width, dy: b, block(set-row(_mark(row))))
        } else {
          txr(gx + w, b, w, row.label, weight: "semibold")
        }
        tx(gx + w + between, b, row.text, w: sentence-width, pitch: _text.pitch)
      }
      gx += w + between + sentence-width + apart
    }
  }
}

/// The repository's structure page: where each part's files stand in the repository at the pin. Rows are the
/// directories that hold them, with the ancestors that fork to them, indented by the shown ancestors above; columns
/// are the parts that own files, ordered by the row of their largest directory. A bar is the bytes a part places
/// directly in a directory, on one scale for the page; the part's largest directory is dark; a line joins the
/// topmost and bottommost directory of the page's rows a part places files in; a row more than one part places
/// files in says how many at its right. The legend under the rows names each mark. Rows and columns that do not
/// fit one page continue on further pages under the same head, each band of rows and columns that holds a cell
/// on a page of its own (a row band of only forking ancestors takes one page); content that does not fit the
/// room the rows leave, or a legend wider than the body, is refused.
#let _whereabouts-page(w) = context {
  let body-right = page-width - margin
  let set-small = text.with(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
  let set-name = text.with(size: sizes.text, weight: "semibold", fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let lead-font = if _quiet-look { serif } else { sans }
  let lead-style = if _quiet-look { "italic" } else { "normal" }
  if measure(text(font: display, weight: _title-weight, size: sizes.title, w.title)).width > body-right - margin + 0.5pt {
    panic("plates_structure_page_too_long: the title passes the body")
  }
  for said in (w.lead, w.question, w.answer) {
    if measure(text(font: lead-font, size: sizes.text, style: lead-style, said)).width > body-right - margin + 0.5pt {
      panic("plates_structure_page_too_long: the legend does not fit the body")
    }
  }
  let legend-width = calc.max(0pt, ..w.legend.map(entry => measure(set-small(entry.text)).width))
  if legend-width > body-right - margin - 24pt { panic("plates_structure_page_too_long: the legend does not fit the body") }
  let legend-pitch = 14pt
  let legend-first = _frame.body-bottom - 12pt - (w.legend.len() - 1) * legend-pitch
  let draw-legend() = {
    for (i, entry) in w.legend.enumerate() {
      let b = legend-first + i * legend-pitch
      if entry.mark == "bar" { place(top + left, dx: margin, dy: b - 4pt, pdf.artifact(rect(width: 16pt, height: 5pt, fill: mid))) }
      else if entry.mark == "dark" { place(top + left, dx: margin, dy: b - 4pt, pdf.artifact(rect(width: 16pt, height: 5pt, fill: ink))) }
      else { place(top + left, dx: margin + 3pt, dy: b, pdf.artifact(text(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline", "2"))) }
      tx(margin + 24pt, b, entry.text, size: "small", fill: soft)
    }
  }
  let rows-top = _e.bodyTop * 1pt + 40pt
  let drawn = 0
  // The shared-directories register, on its own pages before the parts.
  let shared-count = w.shared.len()
  let line-pitch = 14pt
  if shared-count > 0 {
    let room = legend-first - 18pt - (rows-top + 22pt)
    let body-w = body-right - margin
    let block(body) = box(width: body-w, { set par(leading: line-pitch, spacing: line-pitch); set-small(body) })
    let count-text(entry) = str(entry.at("count", default: entry.parts.len())) + " · " + entry.parts.map(one => one.name + " " + one.kb + " KB").join(" · ")
    let one-line = measure(block("Ag")).height
    for entry in w.shared {
      for one in entry.parts {
        if calc.max(0pt, .._name-pieces(one.name + " " + one.kb + " KB").map(piece => measure(set-small(piece)).width)) > body-w + 0.5pt {
          panic("plates_structure_page_too_long: a piece of a shared directory row is wider than the body")
        }
      }
    }
    let heights = w.shared.map(entry => 30pt + calc.max(0pt, measure(block(count-text(entry))).height - one-line))
    let pages = ()
    let current = ()
    let used = 0pt
    for (i, entry) in w.shared.enumerate() {
      let hgt = heights.at(i)
      if hgt > room { panic("plates_structure_page_too_long: a shared directory row is taller than a page") }
      if used + hgt > room and current.len() > 0 {
        pages.push((rows: current, end: used))
        current = ()
        used = 0pt
      }
      current.push((i: i, y: used, h: hgt))
      used += hgt
    }
    if current.len() > 0 { pages.push((rows: current, end: used)) }
    for (p, page) in pages.enumerate() {
      if p > 0 {
        if _foot-look != "sheet" { plates-foot() }
        pagebreak()
      }
      _head(if p == 0 { w.at("section", default: none) } else { w.at("continued", default: none) }, w.title,
        lead: w.question, label-style: (size: "small", font: sans, fill: soft))
      if p == 0 {
        tx(margin, _e.bodyTop * 1pt, w.answer, weight: "semibold")
        tx(margin, _e.bodyTop * 1pt + 16pt, w.lead, size: "small", fill: soft, font: lead-font, style: lead-style)
      } else {
        let first = page.rows.first().i
        let last = page.rows.last().i
        txr(body-right, _e.bodyTop * 1pt - 6pt, 240pt, "(" + str(first + 1) + "–" + str(last + 1) + " / " + str(shared-count) + ")", size: "small", fill: soft)
      }
      tx(margin, rows-top, upper(w.sharedHeading), size: "small", weight: "semibold", fill: soft)
      for placed in page.rows {
        let entry = w.shared.at(placed.i)
        let y = rows-top + 22pt + placed.y
        tx(margin, y, entry.path, weight: "semibold")
        txr(margin + _half, y, 120pt, entry.kb + " KB", size: "small", fill: soft)
        tx(margin, y + 14pt, count-text(entry), size: "small", fill: soft, w: body-w, pitch: line-pitch)
        let extra = placed.h - 30pt
        place(top + left, dx: margin, dy: y + 20pt + extra, pdf.artifact(line(length: body-w, stroke: _line.hair + rule)))
      }
      draw-legend()
      drawn += 1
    }
  }
  // The parts register: group headers and part rows, two halves a page, each row a stacked bar and its directory line.
  let col-width = _half
  let name-width = calc.max(0pt, ..w.parts.map(part => measure(set-name(part.label)).width))
  let total-width = calc.max(0pt, ..w.parts.map(part => measure(set-small(part.kb + " KB · " + part.filesText)).width))
  if name-width + total-width + 48pt > col-width {
    panic("plates_structure_page_too_long: a part's name or totals do not fit the room the row leaves")
  }
  let bar-most = col-width - name-width - total-width - 36pt
  let dirs-text(part) = part.dirs.map(d => d.suffix + " " + d.kb + " KB").join(" · ")
  let dirs-block(part) = box(width: col-width, { set par(leading: line-pitch, spacing: line-pitch); set-small(dirs-text(part)) })
  let dirs-one = measure(box(width: col-width, { set par(leading: line-pitch, spacing: line-pitch); set-small("Ag") })).height
  for part in w.parts {
    for d in part.dirs {
      if calc.max(0pt, .._name-pieces(d.suffix + " " + d.kb + " KB").map(piece => measure(set-small(piece)).width)) > col-width + 0.5pt {
        panic("plates_structure_page_too_long: a directory entry is wider than the part's half")
      }
    }
  }
  let items = ()
  let last-group = none
  for part in w.parts {
    if last-group != part.group {
      let count = w.parts.filter(p => p.group == part.group).len()
      items.push((kind: "group", group: part.group, count: count))
      last-group = part.group
    }
    items.push((kind: "row", group: part.group, part: part))
  }
  let height-of(item) = if item.kind == "group" { 18pt } else { 32pt + calc.max(0pt, measure(dirs-block(item.part)).height - dirs-one) }
  let half-room = legend-first - 18pt - (rows-top + 22pt)
  let pages = ()
  let halves = ()
  let current = ()
  let used = 0pt
  for item in items {
    let hgt = height-of(item)
    if hgt > half-room { panic("plates_structure_page_too_long: a row does not fit an empty half") }
    if used + hgt > half-room and current.len() > 0 {
      halves.push((items: current, end: used))
      current = ()
      used = 0pt
      if halves.len() == 2 { pages.push(halves); halves = () }
    }
    current.push((item: item, y: used))
    used += hgt
  }
  if current.len() > 0 { halves.push((items: current, end: used)) }
  if halves.len() > 0 { pages.push(halves) }
  for (page-index, page-halves) in pages.enumerate() {
    if drawn > 0 or page-index > 0 {
      if _foot-look != "sheet" { plates-foot() }
      pagebreak()
    }
    _head(if drawn == 0 and page-index == 0 { w.at("section", default: none) } else { w.at("continued", default: none) },
      w.title, lead: w.question, label-style: (size: "small", font: sans, fill: soft))
    if drawn == 0 and page-index == 0 {
      tx(margin, _e.bodyTop * 1pt, w.answer, weight: "semibold")
      tx(margin, _e.bodyTop * 1pt + 16pt, w.lead, size: "small", fill: soft, font: lead-font, style: lead-style)
    } else {
      txr(body-right, _e.bodyTop * 1pt - 6pt, 240pt, "(" + str(page-index + 1) + " / " + str(pages.len()) + ")", size: "small", fill: soft)
    }
    tx(margin, rows-top, upper(w.partsHeading), size: "small", weight: "semibold", fill: soft)
    let common = w.at("omittedPrefix", default: "")
    if common != "" {
      let heading-w = measure(text(size: sizes.small, weight: "semibold", tracking: _tracking, upper(w.partsHeading))).width
      tx(margin + heading-w + 12pt, rows-top, common, size: "small", fill: soft)
    }
    for (side, half) in page-halves.enumerate() {
      let x = margin + side * (_half + _gap)
      for placed in half.items {
        let y = rows-top + 22pt + placed.y
        if placed.item.kind == "group" {
          tx(x, y + 10pt, placed.item.group + " · " + str(placed.item.count), size: "small", weight: "semibold", fill: soft)
        } else {
          let part = placed.item.part
          tx(x, y + 11pt, part.label, weight: "semibold")
          let offset = 0pt
          for d in part.dirs {
            let seg-width = if w.scale > 0 { d.bytes / w.scale * bar-most } else { 0pt }
            if seg-width > 0pt {
              place(top + left, dx: x + name-width + 12pt + offset, dy: y + 5pt,
                pdf.artifact(rect(width: calc.max(0.5pt, seg-width - 1pt), height: 6pt, fill: if d.primary { ink } else { mid })))
            }
            offset += seg-width
          }
          txr(x + col-width, y + 11pt, total-width, part.kb + " KB · " + part.filesText, size: "small", fill: soft)
          tx(x, y + 25pt, dirs-text(part), size: "small", fill: soft, w: col-width, pitch: line-pitch)
          let extra = height-of(placed.item) - 32pt
          place(top + left, dx: x, dy: y + 29pt + extra, pdf.artifact(line(length: col-width, stroke: _line.hair + rule)))
        }
      }
    }
    draw-legend()
    drawn += 1
  }
}

/// The opened part page: the first part in the record's order — most relations touching it first — whose page
/// fits the body: its title, counts and details, a row for each file it owns, a column for each relation that
/// starts or ends at it, and the legend. Refused with `plates_opened_part_too_long` when none fits.
#let _opened-page(p, c) = context {
  let body-right = page-width - margin
  let set-row = text.with(size: sizes.text, fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let set-small = text.with(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
  let set-part = text.with(size: sizes.text, weight: "semibold", fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let (least-pitch, pitch-most, least-column, bar-height, legend-pitch, bar-most, gap) = (15pt, 40pt, 72pt, 5pt, 14pt, 160pt, 24pt)
  let (head-top, detail-top) = (146pt, 146pt + 28pt)
  let caps-width(body) = measure(text(size: sizes.small, weight: "semibold", tracking: _tracking, upper(body))).width
  // The layout of one candidate where it fits the body, or none.
  let layout-of(o) = {
    if measure(text(font: display, weight: _title-weight, size: sizes.title, o.title)).width > body-right - margin + 0.5pt { return none }
    if measure(set-part(o.counts)).width > body-right - margin + 0.5pt { return none }
    if measure(set-part(o.answer)).width > body-right - margin + 0.5pt { return none }
    let legend-first = _frame.body-bottom - 12pt - (o.legend.len() - 1) * legend-pitch
    let term-width = calc.max(16pt, ..o.details.map(d => measure(set-part(d.label)).width)) + 14pt
    if term-width >= body-right - margin { return none }
    let detail-width = body-right - margin - term-width
    for d in o.details {
      if calc.max(0pt, .._name-pieces(d.label).map(piece => measure(set-part(piece)).width)) > term-width - 14pt + 0.5pt { return none }
      if calc.max(0pt, .._name-pieces(d.text).map(piece => measure(set-row(piece)).width)) > detail-width { return none }
    }
    let b = detail-top
    for d in o.details {
      b += calc.max(
        measure(wrapped(d.label, term-width - 14pt, _style(_size("text"), sans, "semibold", ink, "normal"))).height,
        measure(wrapped(d.text, detail-width, _style(_size("text"), sans, "regular", ink, "normal"), spread: true)).height) + _text.pitch
    }
    let table-top = (if o.details.len() == 0 { head-top + _text.pitch } else { b - _text.pitch }) + 28pt
    let file-width = calc.max(caps-width(o.fileHeading), ..o.rows.map(row => measure(set-row(row.path)).width))
    let num-width = calc.max(0pt, ..o.rows.map(row => measure(set-small(row.kb)).width))
    let band-width = calc.max(caps-width(o.ageHeading), ..o.rows.map(row => measure(set-small(row.age)).width))
    let bar-left = margin + file-width + gap
    let band-left = bar-left + bar-most + 10pt + num-width + gap
    let rel-left = band-left + band-width + gap
    let count = o.relations.len()
    let rel-width = if count == 0 { 0pt } else { (body-right - rel-left) / count }
    if count > 0 and rel-width < least-column { return none }
    if count == 0 and band-left + band-width > body-right + 0.5pt { return none }
    // A relation's name is at most two lines under its column, with the arrow on a line of its own.
    let other-box(rel) = box(width: rel-width - 8pt, { set par(leading: _text.pitch, spacing: _text.pitch); set-part(rel.other) })
    let head-height = calc.max(0pt, ..o.relations.map(rel => measure(other-box(rel)).height))
    if head-height > _text.pitch + 0.5pt { return none }
    let word-width = calc.max(0pt, ..o.relations.map(rel => _name-pieces(rel.other)).flatten().map(piece => measure(set-part(piece)).width))
    if count > 0 and word-width > rel-width - 8pt { return none }
    let arrow-width = calc.max(0pt, ..o.relations.map(rel => measure(set-small(rel.arrow)).width))
    if count > 0 and arrow-width > rel-width - 8pt { return none }
    // The legend: the widest sample decides where the sentences start.
    let sample-width(entry) = if entry.mark == "bar" or entry.mark == "dot" { 16pt }
      else if entry.mark == "leaves" or entry.mark == "arrives" { measure(set-small(if entry.mark == "leaves" { "→" } else { "←" })).width }
      else { measure(set-small(entry.sample)).width }
    let legend-gap = calc.max(24pt, ..o.legend.map(entry => sample-width(entry) + 8pt))
    let legend-width = calc.max(0pt, ..o.legend.map(entry => measure(set-small(entry.text)).width))
    if legend-gap + legend-width > body-right - margin + 0.5pt { return none }
    let sub-top = table-top + head-height + 18pt
    let rows-top = sub-top + 22pt
    let pitch = calc.min(pitch-most, (legend-first - 18pt - rows-top) / calc.max(1, o.rows.len() - 1))
    if pitch < least-pitch { return none }
    (
      o: o, term-width: term-width, detail-width: detail-width, table-top: table-top, file-width: file-width,
      num-width: num-width, band-width: band-width, bar-left: bar-left, band-left: band-left, rel-left: rel-left,
      rel-width: rel-width, head-height: head-height, sub-top: sub-top, rows-top: rows-top, pitch: pitch,
      legend-first: legend-first, legend-gap: legend-gap,
    )
  }
  let chosen = none
  for candidate in p {
    let layout = layout-of(candidate)
    if layout != none { chosen = layout; break }
  }
  if chosen == none { panic("plates_opened_part_too_long: no part's page fits the body") }
  let o = chosen.o
  [#heading(outlined: false, bookmarked: true, o.title) <archpub-opened>]
  _head(c.at("section", default: none), o.title, lead: o.question,
    label-style: (size: "small", font: sans, fill: soft))
  tx(margin, _e.bodyTop * 1pt, o.answer, weight: "semibold")
  tx(margin, _e.bodyTop * 1pt + 16pt, o.lead, size: "small", fill: soft)
  // The counts line, then each detail the part states: its name beside its values.
  tx(margin, head-top, o.counts, weight: "semibold")
  let b = detail-top
  for d in o.details {
    tx(margin, b, d.label, weight: "semibold", w: chosen.term-width - 14pt)
    tx(margin + chosen.term-width, b, d.text, w: chosen.detail-width, spread: true)
    b += calc.max(
      measure(wrapped(d.label, chosen.term-width - 14pt, _style(_size("text"), sans, "semibold", ink, "normal"))).height,
      measure(wrapped(d.text, chosen.detail-width, _style(_size("text"), sans, "regular", ink, "normal"), spread: true)).height) + _text.pitch
  }
  // The relation columns' names and relations; the file and age headings stand on the relation line.
  for (j, rel) in o.relations.enumerate() {
    let x = chosen.rel-left + j * chosen.rel-width
    tx(x, chosen.table-top, rel.other, weight: "semibold", w: chosen.rel-width - 8pt, pitch: _text.pitch)
    tx(x, chosen.sub-top, rel.arrow, size: "small", fill: soft)
  }
  let heading(x, body) = {
    set text(tracking: _tracking)
    tx(x, chosen.sub-top, upper(body), size: "small", weight: "semibold", fill: soft)
  }
  heading(margin, o.fileHeading)
  heading(chosen.band-left, o.ageHeading)
  // The rows: each file's path, its bar and the number beside it on one scale, its age band, and a dot in each
  // relation's column that cites it, above a hair rule. The marks are artifacts.
  for (i, row) in o.rows.enumerate() {
    let y = chosen.rows-top + i * chosen.pitch
    tx(margin, y, row.path)
    let length = if o.scale > 0 { row.bytes / o.scale * bar-most } else { 0pt }
    if length > 0pt {
      place(top + left, dx: chosen.bar-left, dy: y - 4pt, pdf.artifact(rect(width: length, height: bar-height, fill: mid)))
    }
    tx(chosen.bar-left + length + 3pt, y, row.kb, size: "small", fill: soft)
    tx(chosen.band-left, y, row.age, size: "small", fill: soft)
    place(top + left, dx: margin, dy: y + 4pt, pdf.artifact(line(length: body-right - margin, stroke: _line.hair + rule)))
    for (j, rel) in o.relations.enumerate() {
      if i in rel.cited {
        place(top + left, dx: chosen.rel-left + j * chosen.rel-width + 3pt - 3.5pt, dy: y - 4pt - 3.5pt,
          pdf.artifact(circle(radius: 3.5pt, fill: ink)))
      }
    }
  }
  // The legend: each mark's sample and its sentence.
  for (i, entry) in o.legend.enumerate() {
    let b = chosen.legend-first + i * legend-pitch
    if entry.mark == "bar" {
      place(top + left, dx: margin, dy: b - 4pt, pdf.artifact(rect(width: 16pt, height: bar-height, fill: mid)))
    } else if entry.mark == "dot" {
      place(top + left, dx: margin + 8pt - 3.5pt, dy: b - 4pt - 3.5pt, pdf.artifact(circle(radius: 3.5pt, fill: ink)))
    } else if entry.mark == "leaves" {
      tx(margin, b, "→", size: "small", fill: soft)
    } else if entry.mark == "arrives" {
      tx(margin, b, "←", size: "small", fill: soft)
    } else {
      tx(margin, b, entry.sample, size: "small", fill: soft)
    }
    tx(margin + chosen.legend-gap, b, entry.text, size: "small", fill: soft)
  }
}

/// The history in time page: the releases reachable from the pin, oldest first, each a row with its name, its date,
/// a bar of the commits it brings since the release before on one scale for the page, the commits' words and the
/// files changed; the rows are a list that takes the pages it needs, as the index's do.
#let _history-page(h) = context {
  let set-name = text.with(size: sizes.text, weight: "semibold", fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let set-small = text.with(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
  let body-right = page-width - margin
  let lead-font = if _quiet-look { serif } else { sans }
  let lead-style = if _quiet-look { "italic" } else { "normal" }
  if measure(text(font: display, weight: _title-weight, size: sizes.title, h.title)).width > body-right - margin + 0.5pt {
    panic("plates_history_page_too_long: the title passes the body")
  }
  for said in (h.lead, h.question, h.answer) {
    if measure(text(font: lead-font, size: sizes.text, style: lead-style, said)).width > body-right - margin + 0.5pt {
      panic("plates_history_page_too_long: the lead passes the body")
    }
  }
  let (lane-cap, lane-least, stem-max, pitch) = (180pt, 15pt, 16pt, 15pt)
  let lane-height = calc.min(24pt, calc.max(lane-least, lane-cap / calc.max(1, h.families.len())))
  if h.families.len() * lane-height > lane-cap + 0.5pt {
    panic("plates_history_page_too_long: the family lanes do not fit their band")
  }
  let label-width = calc.max(0pt, ..h.families.map(f => measure(set-small(f.name + " · " + str(f.count))).width))
  let axis-x = margin + label-width + 16pt
  let axis-w = body-right - axis-x
  if axis-w < 120pt { panic("plates_history_page_too_long: the axis leaves no room") }
  let axis-top = _e.bodyTop * 1pt + 66pt
  let axis-y = axis-top + h.families.len() * lane-height
  let list-top = axis-y + 24pt
  // Each list row's columns: name, date, commits words, files words, each fitted to its widest, and the whole
  // within its half or refused.
  let gap = 12pt
  let name-width = calc.max(0pt, ..h.rows.map(row => measure(set-small(row.name)).width))
  let date-width = calc.max(0pt, ..h.rows.map(row => measure(set-small(row.date)).width))
  let commits-width = calc.max(0pt, ..h.rows.map(row => measure(set-small(row.commitsText)).width))
  let files-width = calc.max(0pt, ..h.rows.map(row => measure(set-small(row.filesText)).width))
  if name-width + date-width + commits-width + files-width + 3 * gap > _half + 0.5pt {
    panic("plates_history_page_too_long: a row does not fit its half")
  }
  let per-half = calc.floor((_frame.body-bottom - 8pt - list-top) / pitch)
  if per-half < 1 { panic("plates_history_page_too_long: no row fits the body") }
  let per-page = per-half * 2
  let count = h.rows.len()
  let pages = calc.ceil(count / per-page)
  for n in range(pages) {
    if n > 0 {
      if _foot-look != "sheet" { plates-foot() }
      pagebreak()
    }
    let first = n * per-page
    let last = calc.min(count, first + per-page)
    _head(if n == 0 { h.at("section", default: none) } else { h.at("continued", default: none) }, h.title,
      lead: h.question, label-style: (size: "small", font: sans, fill: soft))
    if n > 0 { txr(body-right, _e.bodyTop * 1pt - 6pt, 240pt, "(" + str(first + 1) + "–" + str(last) + " / " + str(count) + ")", size: "small", fill: soft) }
    if n == 0 {
      tx(margin, _e.bodyTop * 1pt, h.answer, weight: "semibold")
      tx(margin, _e.bodyTop * 1pt + 16pt, h.lead, size: "small", fill: soft, font: lead-font, style: lead-style)
      tx(margin, _e.bodyTop * 1pt + 30pt, h.cumulativeNote, size: "small", fill: soft)
    }
    place(top + left, dx: axis-x, dy: axis-y, pdf.artifact(line(start: (0pt, 0pt), end: (axis-w, 0pt), stroke: _line.hair + soft)))
    tx(axis-x, axis-y + 12pt, h.rows.at(0).date, size: "small", fill: soft)
    txr(body-right, axis-y + 12pt, 120pt, h.rows.at(count - 1).date, size: "small", fill: soft)
    txr(body-right, axis-top - 14pt, 300pt, h.scaleText, size: "small", fill: soft)
    for (fi, fam) in h.families.enumerate() {
      let base-y = axis-top + fi * lane-height + lane-height - 4pt
      tx(margin, base-y, fam.name + " · " + str(fam.count), size: "small", weight: "semibold", fill: soft)
      place(top + left, dx: axis-x, dy: base-y + 2pt, pdf.artifact(line(start: (0pt, 0pt), end: (axis-w, 0pt), stroke: _line.hair + rule)))
    }
    for row in h.rows {
      let x = axis-x + (if h.days > 0 { row.day / h.days } else { 0 }) * axis-w
      let offset = (row.slot - (row.slots - 1) / 2) * 4pt
      let fi = h.families.position(f => f.name == row.family)
      let base-y = axis-top + fi * lane-height + lane-height - 4pt
      if row.cumulative {
        place(top + left, dx: x + offset - 3pt, dy: base-y - 3pt, pdf.artifact(circle(radius: 3pt, stroke: _line.hair + ink, fill: none)))
      } else {
        let pos = if h.scale.kind == "sqrt" { calc.sqrt(row.commits) / calc.sqrt(h.scale.max) } else if h.scale.kind == "log1p" { calc.ln(1 + row.commits) / calc.ln(1 + h.scale.max) } else { row.commits / h.scale.max }
        let hgt = calc.max(2pt, pos * stem-max)
        place(top + left, dx: x + offset, dy: base-y - hgt, pdf.artifact(line(start: (0pt, 0pt), end: (0pt, hgt), stroke: _line.rule + ink)))
      }
    }
    for r in range(first, last) {
      let row = h.rows.at(r)
      let idx = r - first
      let side = if idx < per-half { 0 } else { 1 }
      let j = idx - side * per-half
      let x = margin + side * (_half + _gap)
      let y = list-top + j * pitch
      let b = y + _row-base(pitch)
      tx(x, b, row.name, size: "small", weight: "semibold")
      tx(x + name-width + gap, b, row.date, size: "small", fill: soft)
      tx(x + name-width + date-width + 2 * gap, b, row.commitsText, size: "small", fill: soft)
      tx(x + name-width + date-width + commits-width + 3 * gap, b, row.filesText, size: "small", fill: soft)
    }
  }
}

#let _change-page(c) = context {
  let set-name = text.with(size: sizes.text, weight: "semibold", fill: ink, top-edge: "baseline", bottom-edge: "baseline")
  let set-small = text.with(size: sizes.small, fill: soft, top-edge: "baseline", bottom-edge: "baseline")
  let (pitch, gap, bar-height) = (16pt, 12pt, 5pt)
  let base = _row-base(pitch)
  let body-right = page-width - margin
  if measure(text(font: display, weight: _title-weight, size: sizes.title, c.title)).width > body-right - margin + 0.5pt {
    panic("plates_change_page_too_long: the title passes the body")
  }
  let lead-font = if _quiet-look { serif } else { sans }
  let lead-style = if _quiet-look { "italic" } else { "normal" }
  for said in (c.question, c.lead) {
    if measure(text(font: lead-font, size: sizes.text, style: lead-style, said)).width > body-right - margin + 0.5pt {
      panic("plates_change_page_too_long: the lead passes the body")
    }
  }
  if measure(set-name(c.answer)).width > body-right - margin + 0.5pt {
    panic("plates_change_page_too_long: the answer passes the body")
  }
  let name-width = calc.max(0pt, ..c.rows.map(row => measure(set-name(row.name)).width))
  let bytes-width = calc.max(0pt, ..c.rows.map(row => measure(set-small(row.bytesText)).width))
  let delta-width = calc.max(0pt, ..c.rows.map(row => measure(set-small(row.deltaText)).width))
  let counts-width = calc.max(0pt, ..c.rows.map(row => measure(set-small(row.countsText)).width))
  let delta-left = name-width + gap + bytes-width + gap
  let counts-left = delta-left + delta-width + gap
  if counts-left + counts-width > _half + 0.5pt { panic("plates_change_page_too_long: a row does not fit its half") }
  let items = c.rows.map(row => (kind: "row", row: row))
  let note-pitch = 14pt
  let note-block(note) = box(width: _half, { set par(leading: note-pitch, spacing: note-pitch); set-small(note) })
  let note-one = measure(box(width: _half, { set par(leading: note-pitch, spacing: note-pitch); set-small("Ag") })).height
  for note in (c.at("unchangedText", default: none), c.at("account", default: none)) {
    if note != none {
      if calc.max(0pt, .._name-pieces(note).map(piece => measure(set-small(piece)).width)) > _half + 0.5pt {
        panic("plates_change_page_too_long: a piece of the summary passes its half")
      }
      items.push((kind: "note", text: note))
    }
  }
  let height-of(item) = if item.kind == "note" { pitch + calc.max(0pt, measure(note-block(item.text)).height - note-one) } else { pitch }
  let room = _body - 24pt
  let pages = ()
  let halves = ()
  let current = ()
  let used = 0pt
  for item in items {
    let hgt = height-of(item)
    if hgt > room { panic("plates_change_page_too_long: a summary note is taller than the page") }
    if used + hgt > room and current.len() > 0 {
      halves.push((items: current, end: used))
      current = ()
      used = 0pt
      if halves.len() == 2 { pages.push(halves); halves = () }
    }
    current.push((item: item, y: used))
    used += hgt
  }
  if current.len() > 0 { halves.push((items: current, end: used)) }
  if halves.len() > 0 { pages.push(halves) }
  for (n, halves) in pages.enumerate() {
    if n > 0 {
      if _foot-look != "sheet" { plates-foot() }
      pagebreak()
    }
    _head(if n == 0 { c.at("section", default: none) } else { c.at("continued", default: none) }, c.title,
      lead: c.question, label-style: (size: "small", font: sans, fill: soft))
    let rows-top = _e.bodyTop * 1pt + 24pt
    tx(margin, _e.bodyTop * 1pt, c.answer, weight: "semibold")
    tx(margin, _e.bodyTop * 1pt + 16pt, c.lead, size: "small", fill: soft, font: lead-font, style: lead-style)
    for (side, half) in halves.enumerate() {
      if half == none or half.items.len() == 0 { continue }
      let (x, y) = (margin + side * (_half + _gap), rows-top)
      for (i, at) in half.items.enumerate() {
        seg((x, y + at.y), (x + _half, y + at.y), w: if i == 0 { _line.rule } else { _line.hair }, c: rule)
        if at.item.kind == "row" {
          let b = y + at.y + base
          let row = at.item.row
          tx(x, b, row.name, weight: "semibold")
          tx(x + name-width + gap, b, row.bytesText, size: "small", fill: soft)
          tx(x + delta-left, b, row.deltaText, size: "small", fill: soft)
          tx(x + counts-left, b, row.countsText, size: "small", fill: soft)
        } else {
          tx(x, y + at.y + base, at.item.text, size: "small", fill: soft, w: _half, pitch: note-pitch)
        }
      }
      place(top + left, dx: x, dy: y + half.end, [#line(length: _half, stroke: _line.hair + rule) <archpub-list-end>])
    }
  }
}

/// The plates of one delivery, from the record the publisher writes; `overview` is the overview's page as
/// drawn from the model's statement, or none when the model states no overview.
#let plates(r, overview: none) = {
  let words = r.words
  // Whether the plates have an overview is one fact, which the build states to the record and to this class.
  assert((overview != none) == (r.front != none), message: "the overview drawn and the record's entry for it disagree")
  // Dated by the revision's commit; without the checkout, by the time it is typeset.
  let date = if r.committed == none { auto } else {
    let c = r.committed
    datetime(year: c.at(0), month: c.at(1), day: c.at(2), hour: c.at(3), minute: c.at(4), second: c.at(5))
  }
  set document(title: r.title + ": " + words.plates, author: r.editors, description: r.summary,
    keywords: r.keywords, date: date)
  set page(width: page-width, height: page-height, margin: 0pt, fill: paper,
    background: if _notebook-look != none { _notebook-dots() } else if _page-look != none and _page-look.at("frame", default: none) != none { _zone-frame(_page-look.frame) })
  set text(lang: r.locale.split("-").first(), region: if "-" in r.locale { r.locale.split("-").last() } else { none },
    font: sans, size: sizes.text, fill: ink, stretch: 100%)
  set par(leading: _text.leading, spacing: _text.leading)
  show heading: it => place(hide(it.body))
  pdf.attach(_shared.delivered.model, read(_shared.files.model, encoding: none), relationship: "source", mime-type: "application/json",
    description: words.attached)

  // Title page: the name and question on the left, the summary as a standfirst on the right, the byline below.
  [#heading(outlined: false, bookmarked: true, r.title) <archpub-cover>]
  tx(margin, _baseline.label, _caps(words.plates), size: "small", weight: "semibold", fill: soft)
  // The bands stand from under the label down to a gap above the byline's rule: the summary's at its measure against
  // the right margin, the title's across the rest of the body, a gap from it. The byline's rule stands at a fixed
  // distance above the page's bottom edge, its lines under it, so the page's size moves the bands' foot and the byline.
  let (band-top, band-gap, summary-width) = (96pt, 44pt, 560pt)
  let title-width = page-width - 2 * margin - band-gap - summary-width
  let byline-rule = page-height - 140pt
  // A style whose face is wide sets its cover title at the size its page states (`cover`), or the house's size.
  let cover-size = if _terminal-look != none { _terminal-look.at("cover", default: _e.cover) } else { _e.cover }
  _band(margin, band-top, title-width, byline-rule - 24pt - band-top, {
    set text(top-edge: "baseline", bottom-edge: "baseline")
    line(length: 72pt, stroke: _line.cover + green)
    // The title's first baseline sits a cap height and a gap below the rule.
    v(cover-size * 0.72pt + 40pt)
    let cover-text(body) = text(font: display, weight: _title-weight, size: cover-size * 1pt, par(leading: cover-size * 1.08pt, body))
    context {
      let lines = _cover-lines(r.title, title-width, cover-size * 1pt, cover-text)
      if lines == none { block(width: title-width, move(dx: -7pt, cover-text(r.title))) } else {
        [#metadata(lines) <archpub-cover-lines>]
        block(width: title-width, move(dx: -7pt, cover-text(lines.join(linebreak()))))
      }
    }
    v(84pt)
    block(width: title-width - 40pt, text(font: serif, size: sizes.title, fill: soft, par(leading: 44pt, r.question)))
  })
  if r.summary != none {
    _band(page-width - margin - summary-width, band-top, summary-width, byline-rule - 24pt - band-top,
      prose(summary-width, r.summary, .._summary))
  }
  hrule(byline-rule)
  for (i, fact) in r.byline.enumerate() {
    let x = margin + i * 504pt
    tx(x, byline-rule + 36pt, _caps(fact.label), size: "small", weight: "semibold", fill: soft)
    tx(x, byline-rule + 62pt, fact.value, size: "head")
    if fact.note != none { tx(x, byline-rule + 86pt, fact.note, size: "small", fill: soft) }
  }

  // Contents: the overview's entry and the notes in the left half of the first page, the plates' rows beside and
  // after them.
  pagebreak()
  [#heading(outlined: false, bookmarked: true, words.contents) <archpub-contents>]
  _contents(r)
  if _foot-look != "sheet" { plates-foot() }

  // The reading page: the marks the plates share, taught once on a part of the work, before the overview.
  pagebreak()
  [#heading(outlined: false, bookmarked: true, r.reading.title) <archpub-reading>]
  _reading-page(r.reading)
  if _foot-look != "sheet" { plates-foot() }

  // The overview, drawn from the model's statement in place.
  if overview != none {
    pagebreak()
    [#heading(words.overview)#label(r.front.key)]
    overview
  }

  // Plates.
  for p in r.plates {
    pagebreak()
    [#heading(p.title)#label(p.key)]
    context if measure(text(font: display, weight: _title-weight, size: sizes.title, p.title)).width > page-width - margin - _e.claim * 1pt {
      panic("plates_title_too_long: " + p.title)
    }
    // A page drawn as a sheet rules no head and sets no key or title block: its caption, its schedule and its
    // drawing block stand in their place.
    if _foot-look == "sheet" {
      _sheet-page(p)
    } else if _foot-look == "terminal" { _terminal-page(p, r) } else if _foot-look == "swiss" { _swiss-page(p, r) } else if _foot-look == "notebook" { _notebook-page(p, r) } else {
    _head(p.number, p.title, lead: p.question, label-style: (size: "title", font: display, fill: green, weight: _title-weight))
    let count = if _counts-unverified { p.at("unverified", default: none) } else { none }
    _style-mark(r)
    // The line back: after the question, on its line, the overview's element that names this plate's view. Where it
    // passes the margin it gives way to the overview's word, and where that passes too there is none: a long question
    // keeps its plate.
    let lead = text.with(size: _size("text"), font: sans)
    let back-x() = _e.claim * 1pt + measure(lead(p.question)).width + _e.back * 1pt
    let shown-back() = if p.back == none { none } else {
      let fits(words) = back-x() + measure(lead("↖ " + words)).width <= page-width - margin + 0.5pt
      if fits(p.back) { p.back } else if fits(words.overview) { words.overview } else { none }
    }
    context {
      let back = shown-back()
      if back != none { tx(back-x(), _baseline.lead, link(label(r.front.key), "↖ " + back), fill: green) }
    }
    _plate(p)
    _key(p.marks, p.title, count: count)
    // A sheet draws its foot in its title block alone (ISO 7200's fields); an edition's own foot line would run
    // through the zone frame's band, so a sheet page draws none.
    if _foot-look == "line" { plates-foot(unverified-count: p.unverified) } else if _foot-look != "sheet" { _title-block(p) }
    }
  }

  // The repository's structure: where each part's files stand in the repository at the pin, after the plates and
  // before the index; none without a checkout or with no part owning a file.
  if r.at("whereabouts", default: none) != none {
    pagebreak()
    [#heading(outlined: false, bookmarked: true, r.whereabouts.title) <archpub-whereabouts>]
    _whereabouts-page(r.whereabouts)
    if _foot-look != "sheet" { plates-foot() }
  }

  // The opened part: the part the most relations touch, its files and the relations that cite them, after the
  // repository's structure page and before the index; none without a checkout or with no part owning a file.
  if r.at("opened", default: none) != none {
    pagebreak()
    _opened-page(r.opened, r.at("carriers", default: (:)).at("archpub-opened", default: (:)))
    if _foot-look != "sheet" { plates-foot() }
  }

  // The history in time: the releases reachable from the pin, oldest first, after the opened part page and before
  // the index; none without a checkout or a release reachable from the pin.
  if r.at("history", default: none) != none {
    pagebreak()
    [#heading(outlined: false, bookmarked: true, r.history.title) <archpub-history>]
    _history-page(r.history)
    if _foot-look != "sheet" { plates-foot() }
  }

  // The change between two pins: the pin and the release before it, each part's files kept, altered, added and
  // removed with its bytes at the two pins, after the history in time page and before the index; none without a
  // checkout or an earlier release.
  if r.at("change", default: none) != none {
    pagebreak()
    [#heading(outlined: false, bookmarked: true, r.change.title) <archpub-change>]
    _change-page(r.change)
    if _foot-look != "sheet" { plates-foot() }
  }

  // The last pages: the index of the parts, and under it what the plates were built from. The mark after the
  // foot is the plates' end, which the publisher reads the number of pages from.
  pagebreak()
  [#heading(outlined: false, bookmarked: true, words.index) <archpub-index>]
  _index(r)
  if _foot-look != "sheet" { plates-foot(facts: r.closing) }
  [#metadata(none) #label(_shared.labels.end)]
}

/// The figures alone, for use outside the plates: one page a plate, cut to what its figure draws on with a pad about
/// it, on no ground, and its key under it. The figure stands at the pad from the page's left and top, so a place of
/// the figure is a place of the page by one rule: `((x - extent.x) * _k + pad)`. The page is a whole number of pixels
/// wide and its figure a whole number high at `density` pixels a point, so that each pixel of a PNG is one texel of
/// the figure's shapes (see `_plate`). The key keeps the plates' size and breaks between entries; the page is at
/// least as wide as the key's widest entry. No foot stands under a figure alone, so its key states the commit's date.
#let figures-alone(r, density) = {
  set text(lang: r.locale.split("-").first(), region: if "-" in r.locale { r.locale.split("-").last() } else { none },
    font: sans, size: sizes.text, fill: ink, stretch: 100%)
  let pad = _house.plate.alonePad * 1pt
  let whole(length) = calc.ceil(length / 1pt * density - 0.001) / density * 1pt
  // `str` writes a negative number with a minus sign that SVG does not read.
  let number(value) = if value < 0 { "-" + str(-value) } else { str(value) }
  for p in r.plates {
    let items = p.marks.map(entry =>
      box(if entry.at("shape", default: none) == "reference" { entry.label } else [#_mark(entry)#h(_house.mark.gap * 1pt)#entry.label]))
    let set-key = text.with(size: sizes.small, fill: soft)
    context {
      let widest = calc.max(..items.map(item => measure(set-key(item)).width), 0pt)
      let width = whole(calc.max(p.extent.width * _k, widest) + 2 * pad)
      let height = whole(p.extent.height * _k + 2 * pad)
      let (x, y) = (p.extent.x * _k - pad, p.extent.y * _k - pad)
      page(width: width, height: auto, margin: 0pt, fill: none, {
        set par(leading: _text.leading, spacing: 0pt)
        block(width: width, height: height, spacing: 0pt, {
          let shown = (width / _k, height / _k).map(str)
          place(top + left, image(bytes("<svg xmlns='http://www.w3.org/2000/svg' width='" + shown.at(0) + "' height='"
            + shown.at(1) + "' viewBox='" + number(x / _k) + " " + number(y / _k) + " " + shown.join(" ") + "'>" + read(p.file)
            + "</svg>"), format: "svg", width: width, height: height))
          for run in p.runs {
            let set-run = text.with(font: if run.at("face", default: "sans") == "mono" { mono } else { sans },
              size: run.size * _k, weight: if run.weight >= 600 { "semibold" } else { "regular" },
              style: if run.at("italic", default: false) { "italic" } else { "normal" },
              fill: rgb(run.color), top-edge: "baseline", bottom-edge: "baseline")
            place(top + left, dx: run.x * _k - x, dy: run.baseline * _k - y,
              if "measure" in run { _spread(set-run(run.text), run.measure * _k, run.text) } else { set-run(run.text) })
          }
        })
        if items.len() > 0 {
          block(width: width, spacing: 0pt, inset: (x: pad, top: 2pt, bottom: pad), {
            set par(justify: false, leading: 9pt, spacing: 0pt, first-line-indent: 0pt, hanging-indent: 0pt)
            set-key(items.join(h(20pt, weak: true)))
          })
        }
      })
    }
  }
}
