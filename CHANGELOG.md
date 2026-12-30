# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/), and versions follow
[Semantic Versioning](https://semver.org/). Versions below `1.0.0`
remain pre-release contracts and may contain incompatible changes.

## [Unreleased]

## [0.32.0] - 2026-12-30

### Changed

- The repository section's four pages are redrawn as figures. The structure page draws the parts' directories as a
  tree of boxes whose chips are the parts that own files under each directory, single childless directories
  compressed into one joined-path box, siblings in the draft's composition (the child with the most boxes under it
  in the main area beside a column of its siblings, else up to three equal columns), drawn to the deepest level the
  body's height holds, and no byte, file count or scale. The
  opened part page groups its files under their directory by name alone with a dot, and draws the relations citing
  them as boxes joined to each cited file by a curve, ordered by the mean position of the files they cite. The
  history page draws the key nodes the model states (`history`: name, release tag, change) along a serpentine river
  of three level reaches (two at six nodes or fewer) joined by symmetric semicircular turns, dates in the left
  margin and direction chevrons. The change page draws the cards the model states (`changes`: name, title, why,
  what and optional parts) two to a line in the stated order. A model that states no `history` or `changes` has no
  such page; a release tag not reachable from the pin refuses with `model_history_release_unknown` and a part id
  naming no component with `model_changes_part_unknown`. Models gain the optional top-level `history` and `changes`
  lists.
- Lock ETHOS `0.3.0-beta.3` instead of `0.3.0-beta.2` and rebind the hook runtime to it. No
  specification requirement changes (`skip_specs`).
- Lock ETHOS `0.3.0-beta.2` instead of `0.3.0-beta.1` and rebind the hook runtime to it. No
  specification requirement changes (`skip_specs`).
- The four pages after the plates now form one named repository section, labelled «仓库 1/4» to «仓库 4/4» in the
  head's label slot (a continuation reading «仓库 n/4 续»), and the contents lists their four questions after the
  plate rows; a page of contents that takes more than one page now states both the plates' count and the number
  of repository questions. The repository's structure is drawn as a shared-directories register and a parts
  register with stacked byte bars and each directory's shortest unique suffix, replacing the sparse part ×
  directory matrix; no matrix is drawn, the two registers hold every grid.
  The opened part page keeps its small matrix but drops relations that cite none of its files, enlarges the
  dots to seven points, stretches the row pitch to fill the body, and leads with its question and a one-sentence
  answer, the choosing rule standing as a note. The history in time page draws one shared linear date axis with
  a lane per release family and a declared scale (square root or log1p when the largest count exceeds ten times
  the median), excluding the first cumulative release from the incremental scale and keeping its value in the
  list. The change between two pins lists changed parts first with exact signed byte differences (`+17 B` below
  1,000), one summary naming the unchanged parts, and the closed account of the whole tree (owned plus unowned
  grouped by top-level directory).
- The shared-directories register, a part's directory line in the parts register and the change page's summary
  and account wrap within their column at the house's small size, their rows grow by the lines they wrap and
  paginate by measured height; each refuses only an unbreakable piece wider than its column.
- The history page holds a least lane height of 15 points; above twelve families its lanes group by series, the
  family name before its first point, and the answer counts the lanes drawn; more lanes than the band holds
  refuse with `plates_history_page_too_long`.

## [0.31.1] - 2026-12-27

### Fixed

- A page keeps its previews' component labels at the desktop reading floor again. Archify sizes a sublabel up to
  10.5 units when its card has room, so the smallest text of a diagram is no longer always the 9-unit sublabel the
  choice's model assumed: the Big Bank tiered view's chosen diagram drew its 11-unit labels at 13.22 px and failed
  the 13.25 px floor. The choice now reads the smallest node text from Archify's own measure, predicts the size at
  which the reader draws the labels at 1440 × 900, and ranks a diagram below the floor after every diagram that
  meets it.

## [0.31.0] - 2026-12-27

### Added

- The page carries the model's spine. It is titled with the model's question and describes itself with the
  summary; when the model states an overview, the page opens with the overview's panels drawn from that
  statement, the claim as the first, followed by an index of the views and of the parts, each part with its
  kind and the plates that draw it. Every view and part has an address on the page, every plate number is a
  link to its view's address, and the overview's panels are drawn before the page starts so that a page built
  with the plates carries their numbers. A guide is composed under the spine: the author's draft is validated
  as written at the build's quality and strict writing level, the composed page carries the model's title,
  summary, scope, overview and index, the author's reasons, `@meta` and `@source` lines and panels as written,
  the author's heading as the panel `{#guide}`, and a last `@meta` naming the model's locale and pin; an
  address the spine takes that the author already names is suffixed.
- A reading page stands after the contents and before the overview, teaching the plates' marks once: a part of the
  work drawn as a plate draws a part and enlarged, its regions named beside it; the kinds the plates show, each
  with its icon and count; and three groups of rows — a part, its strip, lines and grounds — whose samples are the
  edition's own legend entries and whose sentences are the plates' words in en, zh-CN, zh-TW, es and ko. A row
  stands only where a plate draws its mark. `plates_reading_page_too_long`: a sentence that takes more than two
  lines is refused. Every delivery's plates gain the page, so a pinned delivery's bytes and page count change.
- A repository's structure page stands after the plates and before the index, where each part's files stand in the
  repository at the pin: rows are the directories that hold them and the ancestors that fork to them, columns the
  parts that own files with each part's totals, files and directories, a bar the bytes a part places directly in
  a directory on one scale, the part's largest directory dark, a line joining the topmost and bottommost
  directory a part places files in, and the count of parts at a directory more than one part places files in,
  with a legend under the rows. The page sizes its part columns by the narrowest width, at least 72 points, that
  holds every part's name in two lines and its totals, directory count and numbers; the columns a page holds
  follow from that width and share the room equally. Rows and columns that do not fit continue on further pages
  under the same head, each carrying its band of rows, its band of columns and the legend, and a band pair with
  no cell takes no page unless its row band holds no cell at all.
  `plates_structure_page_too_long`: a body without room for one row or one column, a part's name over two lines or
  an unbreakable piece wider than the room the rows leave, totals, directory counts or the numbers beside the
  bars wider than that room, or a legend wider than the body are refused. A delivery built with a checkout whose parts own files
  gains the page, so its bytes and page count change.
- A history in time page stands after the opened part page and before the index: the releases reachable from the
  pin's commit, oldest first, one per commit by the highest version among its tags. Each row states the release's
  name and date, a bar of the commits it brings since the release before on one scale for the page with the
  commits' words, and the files those commits changed; rows take the pages they need as the index's do. Without a
  checkout or a release reachable the page is absent; `plates_history_page_too_long` refuses a title or lead, or
  a row that does not fit its half.
- A change between two pins page stands after the history in time page and before the index: the pin and the
  newest release reachable before it, one row for each part that owns a file at either pin with its bytes at the
  two pins and the counts of its files kept, altered, added and removed. `plates_change_page_too_long` refuses a
  title or lead, or a row that does not fit its half.
- An opened part page stands after the repository's structure page and before the index: the component the most
  relations touch whose page fits the body, opened on its files at the pin. The title names the part and that it is opened, the lead the
  rule; a line states its kind, the number of its files, their bytes in KB of 1000 bytes and the relations that
  touch it, and each detail it states stands with its name beside its values. Each file it owns stands on a row in
  path order with a bar on one scale, its number in KB and its age band in the plates' words; each relation that
  starts or ends at the part stands as a column with → (leaving) or ← (arriving) and its other part, with a dot in
  the row of each file of the part it cites, and a legend under the rows names the marks the page draws. Without a
  checkout or files the page is absent; `plates_opened_part_too_long` refuses a work when no candidate's title,
  counts line, details, legend, rows, columns, names, paths or relation lines fit. A delivery built with a checkout
  whose parts own files gains the page, so its bytes and page count change.
- `page_model_mismatch`: the delivered page is read back and refused when it does not carry the spine; every
  failed check is named.
- Two page styles of the house beside `register` (考工): `drawing` (图样), a drawing sheet, and `monograph` (书志). A
  style file names one as its `house`; each states its palette unless the file names one, its faces, its figure's
  proportions and its page: `drawing` sets the sheet's zone frame and the band under its figure, three cells on the
  frame's columns for the schedule of parts, the schedule of relations and the drawing block, and withholds the
  plates' `emphasis` mark (`styles.<name>.omits`), so every wire of its figures is drawn alike; `monograph` sets its
  foot in a line. The faces they name join the house's supply: IBM Plex Sans, IBM Plex Mono, Noto Serif SC and the
  italic of Source Serif 4; a face a page style names that neither supply holds is refused with `typeface_missing`.
- A style file gives a kind its `letter`, the one capital a drawing sheet letters its parts with; a kind it states
  none for takes its category's.
- The plates' line table (`lines` in `src/house.json`) and its reference, `docs/reference/lines.md`; the record of
  the routing and the sheet, `docs/research/layout-and-routing.md`.
- `plates_relations_wider`: Typst sets a plate's relation labels wider than the engine measured them.
- `plates_schedule_over`: a drawing sheet's schedule of parts or of relations past its fixed groups (two groups of
  eight rows, sixteen entries) is refused; a schedule word wider than its fixed column is refused with
  `plates_text_wider` or `plates_relations_wider`, and the columns never widen.
- A view's `members` or an inline tier's `members` may name a group as one part: the group is drawn as one card, the
  relations that touch its members fold onto the card and aggregate one to an ordered pair, and the group's own view
  stands as an expansion plate right after the first view that names it. The card names that plate (`group → 04`) and
  the expansion names the card and the sheet it opens; `model_view_bundle_small` and `model_view_bundle_overlap`
  refuse a bundle of one component, or a group drawn with one of its members.
- A third page style, `signature` (本色, one ink): it draws every kind, check and mark in the palette's ink and its
  age bands as tints of that ink toward the ground (`styles.<name>.ink.dye`), and keeps the palette's accent for what
  the work does not vouch for. Its reading column tables the parts the plate draws with the number of files each
  claims at the pin (`owns`, `noFile`), its part notes carry the same count at the right end of each name line with a
  hair rule closing each note, and its foot counts the parts that claim no file and the relations that cite none on
  the plate, and the edition's on its other pages. It sets titles at semibold (`page.titleWeight`) and lifts no
  figure (`figure.lift: false`).
- The queue's item `page` is finished: the twelve published works rebuilt with the page's spine (publisher 0.30.0)
  are titled with the model's question, open with an overview drawn from the model's statement, carry an index of
  views and parts with an address for each, and link each view's plate number to its address; the pages weigh 3.75
  to 7.82 MB, each cited file once.
- The queue's item `delivery-layout` is finished: a delivery lays out each thing by kind, the print edition, the
  page and the manifest at its top, each page's image in `images/` named by what it shows, and the model, the pinned
  data and the reader file in `data/`; the manifest records delivery version 11.
- The queue's item `composable-parts` is finished: a part is one card of regions drawn where the part has the
  fact, the words of a measure come from its fact, a kind's icon stands by its label on the card, a plate's key
  keeps the strip and the lines, and a reading page after the contents and before the overview teaches the
  figures' marks once.
- A fifth page style of the house beside `register`, `drawing`, `monograph` and `signature` is `swiss` (瑞士): a
  grid poster with a heavy rule under twelve column ticks, the plate's number in the accent, a
  large bold grotesque title and its question, the view's counts of parts, relations and paths at the right, its
  statements numbered down the left column, a key of colour blocks with counts and a foot of facts over a rule. Its
  figures are flat fields filled by their kind's category (`figure.fill: "kind"`): the palette's oldest dye for the
  category the house marks with the accent, the ink for one outside the system, the paper within an ink stroke for
  the database and the palette's lightest dye for the rest, with names in the contrasting ink. Its palette is white paper, black
  ink, greys and the accent, the accent the house's `seal.cinnabar` token named rather than written again; Work
  Sans Regular and Bold join the house's supply under the OFL.
- A sixth page style of the house is `notebook` (札记): dot-grid paper in ink and blue, the title on a highlighter
  stroke over its question, a hand-drawn figure, and a side column as tall as the figure with the first sentence of
  the view's summary on a taped note at its top and the key at its foot. Every stroke is drawn from a fixed seed:
  cards in wobbled outlines, the accent's category hatched in orange, the outside category in a heavier outline, the
  database in a double one, and the relations into the view's hub in a heavier blue. What does not fit is refused as
  `overview_notebook_refused`. LXGW WenKai Regular (霞鹜文楷) and its SIL Open Font License join the house's supply.
- A build warns where the author can act: `plate_name_reduced` names a part whose name is wider than its card, so the
  row it stands in is set smaller; `plate_type_reduced` the view that sets the whole work at a smaller type step, with
  what does not fit at the step above; and `plate_notes_unset` a view whose notes the column beside its figure does not
  hold.
- A seventh page style of the house is `terminal` (终端): a dark ground in a monospaced face, a double-ruled frame, a
  head of the work's facts and the plate's place over the view's title and its question, a figure on a quiet dotted ground
  within a dashed edge, a side column with the view's summary at its head and each drawn part's paths at the pin, and an
  inverted status bar in the foot margin below the figure with the plate's place, its counts, the hub's square and the
  licence. Its cards are the ground edged in their kind's category colour, amber for the accent's, teal for the others
  and the ink twice for the database; its wires are the muted line grey with the hub in amber. IBM Plex Mono, already
  supplied, sets the style, and the page is refused as `overview_terminal_refused` when its text does not fit its
  places.

### Changed

- ETHOS moves to 0.3.0-beta.1 and the supply to the latest stable releases: cue 0.18.1, Node 26.15.1 (also in `package.json`'s `devEngines`), `jdx/mise-action` v5.7.0 in `.config/ci/pipeline.cue` with the projected workflow regenerated, the outdated npm packages (including `@fission-ai/openspec` 2.4.2, `eslint` 10.17.0, `lucide-static` 1.96.0, `prettier` 3.10.3 and `typescript` 7.1.2), the icon supply moved with lucide-static and the LikeC4 supply regenerated, and the shared derived-measures rule in `openspec/config.yaml`. `@likec4/language-services` stays at 1.61.1, `knip` at 6.53.0 and `opentype.js` (with its bundled supply) at 2.0.0: 1.62.0 carries a nested `.pnpm` graphology directory the supply lock check refuses, 6.58.0 reports the suite's `--import` fixture as an unresolved import, and 2.0.2 changes text measurement so the poster-faces test fails. The paradigm repair also moves the research pages to canonical states and retires the `canonical_for` relation.
- Every page style prints its own name, labelled with the plates' word for a style in the model's language (样式, 樣式,
  Style, Estilo, 스타일): a register plate states it in the page's top right corner as one row on the title's baseline,
  the label in tracked capitals, then the house's name in the display face, right-aligned at the margin; its key line
  states at its right end, in the accent and only when there is any, the parts that claim no file and the relations
  that cite none; the other styles state it in their feet, a fact of the line foot, a word of the Swiss and notebook
  feet and a piece of the terminal status bar. The name is the house's, from `styles.<name>.name`, Chinese for a
  Chinese model and English otherwise.
- A hand-drawn wire closes every rounded corner: the notebook's pen draws the bend as part of the stroke, so the
  stretches on either side meet it with no gap.
- `register` (考工) takes over the practices of the retired `signature` style: its reading column tables the parts with
  the files each claims at the pin (the accent on a part that claims none) or closes each note with the count and a
  hair rule, its key line counts the parts that claim no file and the relations that cite none at its right end, its
  titles are set semibold in Source Sans 3 and its figures do not lift.
- **Breaking**: the page style `signature` (本色) is retired, with its one-ink palette treatment (`ink.dye`). A style
  file that names `signature` is refused as an unknown page style; a work that names no style takes `register`. 本色
  is to be designed anew.
- A font file is read and parsed once in a process, however many roles, page styles and the overview's glyph check
  name it. The hosted verification's macOS job ran out of heap in `tests/plate-grid.test.mjs` on 2026-12-25, which
  parsed the bundled CJK faces again for every role that named them; that file's peak memory falls from 2.6 GB to
  1.2 GB. No output changes.
- A relation bus whose relations share one label writes that label once, on the hub's stem where every relation of
  the bus travels, between the card and the jog where the branches split or join, not on a branch or on a jog only
  some of them travel. A model's relation
  description is written along its direction, one short phrase, and relations that join and state the same thing write
  the same phrase; the [model reference](docs/reference/model.md) states the rule.
- The overview's lead is set within two thirds of the live width (1000 pt); under a sheet's zone frame the masthead
  and the body below it move down by the frame's drop, and a wrapped lead takes its line before the course. Its blocks
  are packed into rows of halves and thirds to the least height over the whole page: any block may stand in a half
  beside another, and three stand in thirds only when all three are lists or texts. A drawing sheet's overview carries
  no foot line.
- A ring on a wire keeps clear of the figure's edge; where the outer lane has no room for the ring, the wire routes
  inside the figure instead.
- **Breaking:** every page style draws its figures on one grid, which the house states once (`plates.grid`). A figure takes
  the region its page gives every figure, whatever stands beside it; its columns follow from the letters a card holds and
  the way its wires need; its rows and columns are chosen from the view's parts and relations before its words, so the
  languages of a work share one figure; and the figures of a work share one type step and one card. A name wider than its
  card is set smaller with its row, and one that no card holds is refused. A view the grid does not hold is planned by its
  groups or refused with `plate_unfittable`, which names what to change. Every plate of `register`, `drawing`,
  `monograph` and `signature` changes, so a published work changes at its next build.
- **Breaking:** a card holds its part's name, strip and kind. The part's details, and the number and the size of its
  files, stand in its note in the column beside the figure, under the view's summary, at the largest size from 12.5 points
  to 10 at which the column holds them. The reading page's specimen is drawn so too, with the number that leads to its
  note.
- **Breaking:** a plate's record in the manifest states the size of its names in points (`names`) in place of the
  figure's `share` of the body, and its `composition` records the `grid`, or the `kind` its author named.
- The words on a relation's line stand on one row wherever an arrangement holds them so. They were folded past 10 ems.
- Far fewer wires cross. A view's rows are also sought for the wires that cross fewest, not only laid along its arrows'
  direction, so some arrows point up; a wire leaves and enters a card by any of its four sides and may run round the
  others, for which the columns draw in; the wires of a view are led together; and relations of one label share a wire
  only where that crosses no more. A plate's record says `arranged` where its rows were sought so.
- On every plate of every page style a line that crosses another without joining arches over it in a semicircle
  (`lines.rows.crossing.hop`), so neither line is broken; a crossing nearer than the arch's radius to the end of a
  stretch or to the arch before it is left straight. A line that ends on another of the same relations keeps its
  dot. The key of each style draws the crossing as its arch, and the reading page's words name it in every language.
- On `monograph`, whose parts have no box, a line starts and ends at its part's words. Some stood on blank paper beside
  them, since a part was as wide as the widest of its column.
- A boundary takes in the lines between its parts and the words on them. Words wider than the cards beside them broke
  its edge.
- A plate's key and the reading page name only what the page style draws: `monograph` no longer keys a ground its parts
  do not have, kinds show an icon only where cards do, and the page says what a sheet's numbers stand for.
- The key of a page that keys its figure is drawn by the figure's own pen: one sample for each mark the figure draws, the
  kinds drawn alike under one sample.
- The relations into a view's hub are drawn heavier, and keyed, on every build. The hub is read from the model, and a
  build without a checkout drew its lines like any other.
- A relation's label on a line at the figure's edge stands inside the figure. A layout whose label reached past the edge
  was refused, so some plates of every style take another layout.
- The data states where a figure stands on its page for every page style. It named the register's place on the pages of
  `swiss`.
- ETHOS 0.2.0 replaces 0.2.0-beta.18 for linux-arm64, linux-x64 and macos-arm64, locked through
  `github:HengYangDS/ethos` with provenance. 0.2.0 is the first stable release after 0.2.0-beta.18; it changes no
  gate verdict this repository reads and adds no screen gap. No output text changes.
- ETHOS 0.2.0-beta.18 replaced 0.2.0-beta.14 for linux-arm64, linux-x64 and macos-arm64, locked through
  `github:HengYangDS/ethos` with provenance; `.ethos/profile.toml` declares `[screen]` modules `src/cli/report.mjs`
  and `tools/presentation.mjs`. No output text changes.
- Repository tools and the command line write their screen output through presentation modules: the new
  `tools/presentation.mjs` (`say`, `sayJson`, `diagnose`), `src/cli/report.mjs` (`writeOutput`) and a held
  reply stream in the two worker processes. No output text changes.
- **Breaking:** a delivery is laid out by kind. The print edition `<model id>.pdf`, the page `<model id>.html` and
  `manifest.json` stand at its top; the overview's page is `images/overview.png` and `images/overview-<width>.png`
  at other widths, named by what it shows and no longer `00-overview.png`, which read as plate 00 of a view named
  `overview`; each plate's page stays `images/NN-<view>.png` and its figure `figures/NN-<view>.png` and `.svg`; and
  the model, the pinned data and the reader file move into `data/` as `data/model.json`, `data/<model id>.json` and
  `data/<model id>.md`. The manifest records delivery version 11. A model whose id is `model` or `colophon` is still
  refused with `delivery_name_taken`; `manifest` and `acceptance` are now accepted. The plates' PDF still attaches
  the model as `model.json`.
- A plate's figure takes 75% of the body's width, and its reading and part notes the remaining 25% (was 70% and 30%).
- A plate tells its lines apart by type at one relation weight, weight carrying emphasis alone. On a drawing
  sheet a relation that other relations of the view already lead to is drawn at a relation's weight in short dashes
  (9 px dashes, 6 px gaps), its number in a bracketed stadium `(R3)`; the boundary is a dash-dot line (24 px dashes, 2.5 px
  dots); a planned line takes 24 px dashes and a retired line 1.5 px dots; a line ending on another of the same
  relations takes a dot and a crossing breaks the shorter line with a gap, both shares of the line's weight (IEEE
  Std 315-1975 3.1.5, 3.1.6; IEC 61082-1). The widths are 0.53 pt, 1.07 pt and 2.13 pt. The key gains the implied,
  joint and crossing rows.
- A sheet's plain ring is 22 pt wide and the stadium of an implied relation 30 pt; a cited-file count stands past
  the widest ring a sheet sets on its run, so no count stands under an implied relation's stadium.
- A drawing sheet's question, or its general notes, that run past the cell its reading column gives them are refused
  with `overview_sheet_refused`.
- A publication refuses with `delivery_manifest_invalid` a manifest whose model id is not a directory name the
  model schema accepts, instead of copying the delivery to a path outside its root.
- The LikeC4 importer shares one id maker across its views, so views whose ids differ only in case or punctuation
  receive ids of their own.
- A declared coverage include that holds a file is no longer reported as matching no file when another declared
  include holds it too.
- The how-to and reference documents state the commands and rules the product holds: `--media plates`, the fixed
  75:25 figure-to-reading ratio, and the two files the version tool writes.
- The queue's item `palettes-and-styles` is finished: the house holds eight palettes and four page styles, the
  owner's `signature` among them; style sits beside the model in a `style.json` (model version 5); and all twelve
  published works build, each manifest recording the style and palette it is set in and the gates its plates miss
  (82 plates, 55 with a miss, recorded and not refused).

### Removed

- **Breaking:** the rules that chose a matrix, a radial figure or a spine for a view that names none. An author names
  one in the view's `composition`; every other view is drawn in rows.
- **Breaking:** a summary above its figure or in the plate's head, notes under a figure or in two columns, and details on
  the cards. They changed a figure's region from plate to plate.
- The letters and the names of a view's tiers on its plate. The tiers still fix its rows.
- `plate_type_smallest`, which `plate_type_reduced` replaces.

## [0.30.0] - 2026-12-17

### Changed

- `.config/mise/config.toml` selects ETHOS through `"github:HengYangDS/ethos" = "0.2.0-beta.14"` in place of the
  `http:ethos` tables, and `locked_verify_provenance = true` makes every `mise install` verify the archive's GitHub
  artifact attestation again. The lock entries keep their checksums and record `provenance = "github-attestations"`.
  The ETHOS version is unchanged.
- The `product-identity` specification no longer promises the alpha.7 release evidence that the deleted GitLab project
  held (the owner's choice of 2026-12-16): the signed alpha tags stay in the maintainer's checkout and their commits on
  GitHub, and the repository is renamed on GitHub.
- **Breaking:** with `--repo`, a build or a check refuses with `guide_range_missing` a guide's citation whose range is
  not lines of its file at the model's revision (its last line past the file's end, its first line 0, or a range that
  runs backward), whichever media it delivers. Archify refused a range past the end in a diagram, or in a `@source`
  that a `@code` block shows, only when the page was built; any other `@source` range passed, and the delivery printed
  it.

### Removed

- **Breaking for maintainers:** the repository publishes to GitHub alone (the owner's choice of 2026-12-16).
  `.ethos/release.toml` declares the GitHub peer only, `.config/ci/pipeline.cue` projects
  `.github/workflows/verify.yml` alone, and `.gitlab-ci.yml`, the `.gitlab/` templates and `.config/ci/linux/`, which
  only the GitLab jobs used, are gone. GitHub runs the same jobs as before. The product's support for models hosted
  on GitLab is unchanged.

## [0.29.0] - 2026-12-15

### Added

- Four built-in palettes from the research of 2026-11-13: 紫根 `gromwell`, 薰衣 `lavender`, 栗壳 `chestnut` and 刈安
  `kariyasu`. Each keeps the research's ground, ink, accent and its newest and oldest dye; its two middle steps lie
  evenly between those two. They are the largest set of research palettes that pass the rules a model's own palette
  is held to and of which none is closer to another palette, built in or taken in, than the built-in indigo is to
  soot. A model names one as its `palette`, as it
  names the four that were built in already, which do not change.

### Changed

- **Breaking:** The look of a model moves beside it, into a style file the model names. A model of version 5 states the
  page style, the palette and its kinds' icons in a `.json` file beside it or one directory above it, named as `style`,
  so that the models of a work's languages share one file; the file holds `$schema`, `house`, `palette` and `kinds`, and
  a problem is reported at `/style/...` with the file's name in the message. A version 5 model that names a top-level
  `palette`, an `edition` object or a kind's `icon` is refused with `model_field_unknown` at that field, so an earlier
  model is migrated first: `archpub migrate` writes a version 4 model's palette, page style and icons into
  `style.json` beside the written model, which names it, and refuses an existing `style.json` writing nothing. The
  delivery's data records the style file's path and its SHA-256, and the delivery does not carry the file.

## [0.28.0] - 2026-12-14

### Removed

- **Breaking:** The portrait booklet. On 2026-12-13 the owner set the portrait edition aside: it draws the same
  figures as the plates in another form, and building it beside the landscape plates and the page slowed both.
  `--media` now takes `plates` and `page` alone, and `--media booklet`, as any other name, is refused with
  `build_media_invalid` before anything is written; a build that never named the booklet delivers what it delivered.
  With it go the booklet's source, its seven `booklet_*` refusals, its `book` and `type` house tokens (the edge, inset
  and lift of the plates' reading panel, which the plates read from `book`, move to `plates.panel` unchanged), the
  narrow-frame branches it added to the shared layout (side lanes, labels beside their verticals, band clearance, tier
  headings, a narrow matrix's own column widths and row heights), its tests, and Poppler, which only its tests read.
  The delivery format keeps version 10: a delivery never carried a booklet unless the build named it. 0.27.0 is the
  last release that makes the booklet.

## [0.27.0] - 2026-12-13

### Changed

- The bundled Archify moves from 3.3.0 to 3.3.5, the first stable release whose explainer meta accepts
  `feedback_links`. The archive, `renderers/archify/supply/supply.json` and the upstream source contract in
  `.ethos/profile.toml` are taken from one verified artifact: the official v3.3.5 tag (`9045d283`), rebuilt byte for
  byte from its own build toolchain (`9bd02384…3277`). The bundle holds the 132 paths the 3.3.0 supply already held
  plus every module they reach through a static import or a literal `import()` target, 214 files in all; 3.3.5's
  CLI loads its command modules that way, so the closure follows the released CLI rather than static imports alone.
  `modules/` and `story/cli.mjs` stay out as companion trees no publisher path runs. No bundled file is edited.
  In one measured view the narrow preview now reads clean where 3.3.0's crowded a card and crossed a route, so that
  view's diagram stands beside its steps.
- The release tools refuse a package archive that does not match the checkout and the lock it was packed from.
  `npm pack` copies the install tree without reading the lock, so a pack made before an install for the current
  lock carried an older `sisteransi` and LikeC4 parser into the 0.26.1 release. `npm run check:package` and
  `tools/release/archive.mjs assemble` now compare every packed file with the checkout, every bundled package
  with its `inBundle` lock entry and installed files, and the installed tree with the lock's, before a release
  archive is assembled.

## [0.26.1] - 2026-12-12

### Fixed

- A build no longer refuses plates it has laid out. The plates drew their largest part at 320 px and, where a view
  could not hold its strips or a plate lost its notes to them, at 208 px; where no view could be laid out at 208 px,
  the build was refused with `plate_unfittable` although every view had been laid out at 320 px. The Chinese edition
  of the Architecture Publisher work was refused so at its `overview`. The plates now draw at whichever of 320, 264 and
  208 px lays out every view and leaves the fewest plates without their notes, the longest of those that tie, and are
  refused only where no length lays out every view; that `overview` keeps its notes at 264 px. Of the twelve
  published editions, four that drew 208 px now draw 264 px with every plate's notes; the English ETHOS edition draws
  264 px with one plate without its notes, where 320 px would leave three; three whose one plate loses its notes at
  every length draw 320 px; the rest are unchanged.

## [0.26.0] - 2026-12-11

### Changed

- The landscape medium is delivered as `plates`: `--media plates`, the manifest's `plates` record, the typed
  `plates.pdf` and the staged `plates.json`, and the twelve `plates_*` refusal codes; one of its pages remains a
  plate, and the portrait medium remains the `booklet`. The name states what a reader receives, where `edition`
  named a genre both printed carriers are; the product contract now reads 「The media are the plates, the page
  and the booklet」, and the glossary keeps `plate` (图版) for one page and names the medium `plates` (图册).
- ETHOS 0.2.0-beta.14 replaces 0.2.0-beta.12 for linux-arm64, linux-x64 and macos-arm64; no other tool or
  platform of the lock changes.
- Every position on a page follows from the page's size, which the house tokens state once: the tokens give where the
  body ends and where the key's line, the rule over the foot and the foot's line stand by their distances above the
  page's bottom edge (`plates.fromBottom`), in place of the positions `plates.bodyBottom`, `plates.key`,
  `plates.rule` and `plates.foot`; the body, the key, the foot and the area in which the overview's text is checked
  are derived from them, so that the frame of a page of another size needs only its size stated, and the cover's bands
  and byline are measured from the page's right and bottom edges. No page, image or plate changes; a delivery's
  manifest records new digests of the class's inputs (`plates.house`, `overview.house`).
- A build and a check warn of each view whose plate, a matrix aside, has its figure at the smallest type step
  (`plate_type_smallest`), naming the seams its author could split it along: the tiers it declares, else the model's
  groups that hold some of its parts and not all, each with how many it holds, else saying it has none; a view the
  publisher generated is named with the advice to declare views. A matrix's step is its cells' size, so a matrix is
  not warned of. The publisher splits nothing and changes no plate. Of the 82 published plates, the eight drawn in
  tiers at step 0 are warned of, since none at step 0 is a radial figure or a spine: Architecture Publisher's English
  and Chinese `overview` with their five tiers, and the six others, whose models declare neither tiers nor groups,
  with no seam.
- A portrait page holds the same measured facts as the landscape plate and its composition decides only which of
  their marks it draws: the line into a view's hub is drawn heavy on the page as on the plate, and the page's key
  names it, while the card's strip of file ages and a relation's count of cited files stay undrawn
  (`book.figures.omits`). A form leaves a mark out for its composition, never by dropping the fact.
- Lucide 1.88.0 replaces 1.83.0 as the bundled icons: 53 icons are added and 540 redrawn, and none is removed, so a
  model that names a redrawn icon draws its new shape. The bundled example's plates are drawn anew for its `app-window`
  and `database`. Of the published works, AIGW, ETHOS, OpenAI Responses Proxy and the Data Department Work Guidelines
  name redrawn icons (`app-window`, `book-open-text`, `cloud`, `database`, `door-open`, `radar`) and draw them anew
  once pinned to a release that holds this change. The development tools move to their latest releases that are at
  least a day old: Node 26.14.0, the OpenSpec CLI 2.3.0, globals 17.15.0, knip 6.53.0, `playwright-core` 1.65.2 and
  Prettier 3.10.2, with `minimatch` at 11.0.10; the LikeC4 parser bundles fast-equals 6.4.3, immer 11.2.14 and
  tinyrainbow 3.2.1. The runtime dependencies do not change.
- The delivery's manifest records version 10: the plates stand as an object with `pages`, `release` and `date`,
  in place of a top-level array with the release and date on `edition`; `platePages` tells the two shapes apart
  by the shape rather than the version, so a version 8 or 9 delivery keeps its plates and its release.

### Fixed

- The check of a Chinese booklet's justified lines reads its PDF through Poppler's `pdftotext`, which the hosted
  Linux and macOS runners did not have, so the check failed there. The mise configuration now installs Poppler
  26.12.0 from conda-forge on every runner, and where `pdftotext` is still not found the check is skipped with a
  reason that names the program.

## [0.25.0] - 2026-12-02

### Changed

- Relations of different labels that converge on one card run on one trunk: where at least three relations that no bus
  takes enter a card from one side, those from its adjacent row, two or more of one status, share one bar, one stem
  and one arrowhead into the card, each label on its own branch, all on one label row, and a relation of that status
  from a row further away joins the trunk where its corridor reaches the card's channel. A trunk whose labels cannot
  stand clear has no way across. A plate lays each set of rows that gives a trunk out with it and without it, ranks
  the trunk after the plain wires of the same rows and channels where they wire alike, and drops a layout whose
  placement split its trunk; the rules that choose a matrix, a radial figure or a spine read the figure without
  trunks. Of the 82 published plates five draw differently, each with a trunk: four are set at a larger type step and
  one wires better, none smaller or worse; DDWG's Chinese `checks` and Film Kit's English `film`, set at step 0 once
  no card was stretched, are set at steps 1 and 2. Planning them takes 1.15 times as long.
- A plate in tiers sets each part's notes, its name, its details and its paths, numbered on its card by a disc of one
  size in reading order: in one column of three to five modules beside the figure, two columns, or a band of two to
  four columns under it, each tried with every detail and path, then without the paths, then with each part's first
  detail, the first whose notes fit their column and whose figure keeps its type step and wiring taken. A plate with
  notes sets no details on its cards and no list of where its parts live; a matrix, a radial figure or a spine sets no
  notes. A note's details are spread in Chinese as a card's are, and tiers carry capital letters, A, B, C and on,
  where they were numbered, so that they never read as one series with the parts' numbers. The manifest records
  `notes` and the reading `notes`. Every plate's foot is a drawing sheet's title block, its labels in the edition's
  language, with a locator of the parts the plates draw under the plate that first draws each; one wider than the body
  is refused with `edition_title_block_too_long`. On the twelve published editions 29 of 82 plates take notes, 24
  beside the figure and 5 under it; none is set smaller or wires worse.
- **Breaking:** a plate's composition in the manifest no longer records `bands`, `unbanded`, `sides`, `unsided` or
  `justified`, and the table of categories no longer has `spans`: no card is stretched to fill a plate, so the band
  across the figure, the card set on its side and the justified figure are withdrawn. It records `moved`, the cards
  set in a neighbouring row, `bounded` where rows were layered under a narrower limit, and for a plate in tiers whose
  view the matrix's rule weighed, the route defects the rule read (`tiers.routes`). In the box a plate's reading
  leaves, a view without declared tiers is also drawn, and its cards' details set, from its rows with a lone card set
  in a neighbouring row and from rows layered under the limits 4, 3 and 2, with the outline that covers most of the
  box ranked after the type step, never at a smaller step and never with more crossings or more route defects than the
  box's own figure; the outline never weighs declared tiers. On the twelve published editions, 34 of 82 plates draw
  differently and two more no longer need their ranked layout: 10 are set at a larger type step, 5 wire better and
  none worse; DDWG's Chinese `checks` and Film Kit's English `film`, whose band set a larger step, are set at step 0,
  the publisher's own English `files` is drawn as a matrix, and cards set their details on 3 plates against 5.

### Security

- cross-spawn 7.1.2 replaces 7.0.6 among the development tools (GHSA-ghv9-86vm-4v8m, command injection when a batch file is spawned on Windows); OpenSpec 2.2.0 pins 7.0.6, so the repository overrides it. The published package does not carry cross-spawn.

## [0.24.0] - 2026-11-30

### Changed

- LikeC4's language services move to 1.61.1, so the LikeC4 importer reads what LikeC4 1.61 accepts: a `diff` block, `descriptionFile`, `[[…]]` links, deployment groups, `md:` icons and colours such as `#000000`; LikeC4's shop example imports to the same model as before. The bundled parser grows from 5.3 MB to 8.2 MB, and the package by 1.5 %. The CI's `jdx/mise-action` moves to v5.4.0.
- Lucide 1.83.0 replaces 1.74.0 as the bundled icons: 52 icons are added and 49 redrawn, among them `smartphone`, `cloud-upload`, `file-input` and `sunrise`, so a model that names a redrawn icon draws its new shape; none is removed. The bundled example's mobile app is drawn with the new `smartphone`; no published work names a redrawn icon. The development tools move to their latest releases that are at least a day old: CUE 0.18.0, ESLint 10.16.0, knip 6.49.0, markdownlint-cli2 0.24.2 and `@types/node` 26.6.11. The runtime dependencies do not change.

### Fixed

- The LikeC4 parser's third-party notices name the licensed works its bundled packages carry inside their own files, among them Graphviz 16.1.0 (EPL-2.0) and the libraries compiled with it into the bundled Graphviz WebAssembly, the packages LikeC4 inlines into its own, and metrics of IBM Plex Sans (OFL-1.1); 62 of these works were already in the LikeC4 1.60.0 parser that 0.23.0 ships, without their notices. A package that publishes no licence text is given its upstream text with where it was read, or a statement that none is published.

## [0.23.0] - 2026-11-29

### Changed

- A view's summary stands above its figure, at the full width, where its author and the composition rules leave the
  view in tiers, the figure beside the summary misses the blank gate, and below it passes the gate, misses no gate the
  figure beside passes, wires no worse, and is set at a larger type step or, at the same step, with fewer crossings or
  route defects. On the twelve published editions as pinned on 2026-11-29 four plates move and the plates passing the
  blank gate go from 35 to 39 of 82; none misses a gate it passed. Three of the four list each part's files in the
  edition's index only.
- A matrix is measured as a reader sees it: its rules count for the balance gates as lines, as a tiers figure's wires
  do, so a ruled empty cell, which says that two parts do not relate, divides the largest blank rectangle and the
  holes and is no longer blank; a band crossed only by rules is still a blank band, and the diagonal and the
  boundary's brackets stay out. The drawing does not change. On the twelve published editions as pinned on 2026-11-29
  the 12 matrix plates pass the blank gate and the plates passing it go from 24 to 36 of 82; no plate misses a gate it
  passed.
- OpenSpec 2.2.0 replaces 2.1.0 as the repository's specification tool; no other package changes.
- ETHOS 0.2.0-beta.12 replaces 0.2.0-beta.11 for linux-arm64, linux-x64 and macos-arm64; no other tool or platform of the lock changes.
- A tiers figure fills more of its plate. A lone external card of its first or last column stands on its side across
  the figure's height when at least two cards and half the nearest column relate to it, and the figure so drawn clears
  a balance gate the plain figure misses, misses none it passes and wires no worse. Among a plate's layouts that wire
  no worse, one that passes the blank gate is taken before one with a larger type step where it clears a gate, never
  where its blank rises, a card's name is drawn smaller, a label wraps to more lines or it stands a new card on its
  side. The composition is chosen on the figure with every card upright. On eleven published editions as pinned on
  2026-11-28 seven plates change and the plates passing the blank gate go from 20 to 25 of 76; no plate misses a gate
  it passed, wires worse or sets smaller type.

### Fixed

- A plate whose figure keeps the full body sets its view's summary in its head only where the engine's lines fit it,
  every width measured as Typst sets it, and the page sets the summary in no more lines; elsewhere the plate takes the
  better of the summary above the figure and the summary beside a figure of 80 or 65 percent, by crossings, route
  defects, the blank gate where the plan weighs it, and type step. The English edition of Architecture Publisher
  pinned at v0.22.0, refused for its files plate, typesets again: that plate sets its summary above the figure at type
  step 1, with one route defect more than in the head, and misses the blank gate. No other plate of the twelve
  published editions changes.
- The English reading note takes three lines on the contents' first page again, as 0.19.0's did: it says "gives its"
  for "states each component's". The English DDWG edition, refused for a first page 6 points too tall, typesets again.

## [0.22.0] - 2026-11-28

### Added

- A view whose shape is a pipeline is drawn as a spine: its path's stations in rows that alternate direction across
  the box its tiers plate keeps, the path turning down at the box's side under an arrowhead and drawn at a hub's
  weight, which the key names the main path, and every other part hung beside its station on an orthogonal line. The
  rule reads the model alone, after the radial rule and before the matrix's: a path of at least five stations covering
  at least 60 percent of the parts, every other part related to a station, at least half the relations between
  neighbouring stations, and no station sending relations to more than three parts. A plate whose spine cannot be
  drawn or would set smaller type is drawn as the matrix's rule or tiers would draw it, and its composition records
  `refused` with the reason; a view may name `spine`. On the published works the rule admits Architecture Publisher's
  `page`, whose plates stay in tiers for their type and say so; every other plate is drawn as before.
- A view may name its `composition`, `tiers` or `matrix`. Another value is the problem
  `model_composition_invalid`; a named matrix that does not fit its plate is drawn in tiers, with the warning
  `plate_composition_unfitted`.

### Changed

- The operations reference's balance gates are written from the gates the composer measures a plate against, and the
  model reference's and the agent Skill's most cards a plate's row holds from the grid layout's limits, where each was
  stated by hand. `archpub skill` prints the row limits in the Skill's closing section. Every delivered byte is as
  before.
- The agent Skill lists the categories a kind maps to, written from the model's schema, and the built-in palettes by
  their Chinese names and ids, written from the house's tokens, where it counted the categories and named the palettes
  by hand. `archpub skill` prints the two lists with the Skill. Every delivered byte is as before.
- The model reference's sentences of the strip's lengths, the age bands and the colours of a palette of a model's own,
  and the lines reference's sentence of the widths the line trials measured at, are written from the modules and the
  schema that state them, and the bug report's form offers the release's platforms from the mise lock. The glossary
  names no file of a delivery and no count of the balance gates, and the model reference's smallest model and the
  tutorial's model are held valid by a test; the table of top-level fields no longer states the model's format and
  version. The agent Skill points to `--help` for the exit statuses and no longer lists the ids that would give two
  files of a delivery one name. Every delivered byte is as before.
- The data file's format stands once, in a JSON Schema the package ships, `src/pinned/data.schema.json`: every member
  and the keys of every object the data writes, in their order, each with a description. The data takes each object's
  keys and order from it, the data reference's tables are written from it, and the tests hold every data file they
  build to it. It replaces the data reference's tables as the format's statement. Every data file is as before.
- The release's platforms, the archive's members, the runtime dependencies and the variables a child process receives
  each stand once: the platforms in the mise lock, the dependencies in the package, the members in
  `tools/release/archive/members.json`, which the assembly and the declaration read, and the variables in
  `src/environment.json`, which `src/environment.mjs` reads. The operations reference, the README and the how-to are
  written from them. Every output, a release archive's included, is as before.
- **Breaking:** a view whose shape is a hub's is drawn as a radial figure, its centre in the middle of the box its
  tiers plate keeps and its other parts on an ellipse that fills the box. The rule reads the model alone, before the
  matrix's, so a view is drawn alike in every language: a view of at least four parts whose author declared no tiers
  and named no composition, whose part with the most distinct neighbours relates to at least three quarters of the
  others, with no other part related to more than half of them and at least twice as many of its relations going out
  as coming in. A plate whose radial figure cannot be drawn or would set smaller type is drawn as the matrix's rule or
  tiers would draw it, and its composition records `refused` with the reason; a view may name `radial`. A label keeps
  one clearance from other lines in every composition, and the route measure reads slanting lines. In the census of
  the published editions, built from the same works, six plates are drawn radial and the other 70 as before; on the
  six the blank-rectangle gate's misses fall from 5 to 0 and three miss the holes gate.
- A command's four outcomes, each with its exit status, whether it succeeded and the keys of its JSON result, stand
  once in `src/cli/outcomes.json`: the program reads its exit statuses, the last line of its help, its reports'
  closing lines and its JSON results from it, and the command line and refusals references' outcomes are written from
  it. Every command's output is as before.
- **Breaking:** a tiers figure is filled where a measured rule says so. A lone card of its first or last row whose
  kind is a thing outside the code that parts use (the categories `external`, `database`, `cloud` and `messagebus`),
  and to which at least half the cards of its neighbouring row relate, is drawn as a band across the whole figure,
  each wire entering it straight; beside a plate's chosen figure that misses a balance gate, the same figure with
  each row spread across the width is drawn, and taken only when it clears a gate, misses none the chosen figure
  passes and crosses no more. A filled figure is kept only when its crossings and route defects are no more than
  plain, and never when its boundary would enclose an outside card. A plate's composition records its `bands`, a
  band the guard took back (`unbanded`) and `justified`; the matrix's rule reads the figure as filled. In the census
  of the published editions, built from the same works, 4 of the 54 plates that missed the blank-rectangle gate pass
  it and none comes to miss a gate.
- **Breaking:** a view of at least eight parts that declares no tiers is drawn as a matrix when its figure in
  tiers at the full width has at least two route defects and a matrix fits: a row and a column for each part, in
  the order its relations flow, and a cell holding the label of the relations from one part to another, in the
  box its tiers plate keeps, so its reading and summary are unchanged. The edition, plates, page images, figures
  alone, the data file's faces and the manifest records of such views change; a matrix plate's composition
  records `kind: "matrix"` and the tiers figure's route defects, and its faces hold each cell's outline.
  `src/house.json` gains `strokes.cellRule` and `strokes.diagonal` and `src/overview/house.typ` a matrix key's
  samples, so the manifest's digests `edition.house` and `overview.house` change. Every other plate is drawn
  as before.

### Fixed

- A figure moved across its plate to centre its ink keeps its boundary inside the plate, out to the outer edge of the
  boundary's stroke: the move and the check that nothing is drawn outside the plate count the boundary's frame, which
  still weighs nothing in the balance measures, and the move, a whole number of pixels, is rounded inward. The English
  Architecture Publisher edition's `models` plate drew its boundary 20.5 px past its edge. In the census of the
  published editions, built from the same works with dev's code and with this, 2 of 76 plates change, `models` and the
  English Film Kit edition's `narration` plate, whose cards reached 0.5 px past its edge; no card and no boundary's
  stroke lies past any plate, and the census's counts are as on dev.

## [0.21.0] - 2026-11-27

### Added

- `archpub --help --json` prints `commands` beside `usage`: the program as data, each command with its name, usage,
  group, description, arguments, options and the commands it holds. The operations reference's list of commands
  is written from it by `tools/docs/references.mjs`.
- `src/refusal.json` holds every code the publisher raises or reports, each once with its meaning; the type check
  refuses a raise of a code it does not hold, and `tools/docs/references.mjs` writes the refusals reference from
  it. The reference gains a table of the problems' codes, with the refusals that carry them, and one of
  warnings, and names the four `layout_*` refusals it lacked.

### Changed

- **Breaking:** each mark is stroked at one width the house states. An overview's station on a stretch of
  parallel tracks is ringed at 1.7 pt, as every station is, where it was ringed at 1.4 pt; a plate's key draws
  the sample of an outside part at a card's width, 0.8 pt where it was 0.7 pt, and that of a planned or a retired
  status at a relation's weight, about 1.07 pt where it was 1 pt, its dashes and gaps longer by the same share.
  The overview's page, the edition, the page images and the figure alone of such a plate change; no other drawn
  width does. Every stroke width the figure, the class and the seal draw is a token of `src/house.json`, which
  gains `strokes`, a weight for each mark of the pages that had a number of its own and the seal's strokes as
  shares of its size; a test refuses a width that holds a number. The manifest's digests of the class's inputs,
  `edition.house` and `overview.house`, change: they cover the edited class, drawing and tokens.
- The model reference's table of palettes and the lines reference's table are written from `src/house.json`,
  which gains a palette's sentence on its colours and a line row's question and what the page does for it; the
  data reference's tables of the data's members and an evidence row's keys are the format's statement, which
  the tests read. No page, image, figure or file a delivery lists changes. The manifest's digests of the
  class's inputs, `edition.house` and `overview.house`, change: they cover the house tokens, and change again
  whenever that text is reworded.
- **Breaking:** a stretch of the overview's course whose track is named with a NUL character or with more than
  2,000 characters (a character outside the Basic Multilingual Plane counts as two) is refused
  (`model_overview_invalid`); the schema of 0.20.0 refused the longer name already, and the schema refuses a NUL
  character from this release on.
- The model's schema states the categories, the built-in palettes and the languages as the tables that own them
  do, written from them, and the default palette once, as its `default`. A table of words that lacks a language
  of `src/locales.json`, or holds another, stops the publisher at import. No page, image, figure or file a
  delivery lists changes. The manifest's digests of the class's inputs, `edition.house` and `overview.house`,
  change: they cover the overview's class, which takes the model's language from the publisher.
- The model's schema describes every top-level field, which an author's editor shows, and the model reference's
  table of them is written from it; `locale` states `en` as its default.
- `archpub check` reports a refused model before it loads the faces its texts are measured in, in 0.12 s where
  it took 0.79 s. The model reference names each category's default icon, and its overview section is a page
  of its own, `docs/reference/overview.md`.
- The LikeC4 import keeps an id up to the model's longest, 128 characters with a suffix that keeps it unique,
  where it cut at 120. The model's schema states its default category, `backend`; how each category looks
  stands in one table, from which the schema's categories are written.
- The publisher reads the fields each object of a model takes and the fewest items of each list from
  `src/model/schema.json`, as it reads the model's patterns and limits. The schema now accepts a spur of the
  overview's course that names its view, as the publisher always did; a spur without `at` reports it before
  its other problems, as every object reports a missing field.
- The model's schema is the one statement of the rules a single value is held to: the publisher reads the
  model's format and version, its categories and statuses, and its patterns and longest lengths from
  `src/model/schema.json`, and the model reference's rules of ids, text and paths are written from it. The schema
  now refuses what the publisher always refused by such a rule: a NUL in a text, an empty segment in a path,
  and a model's id that names a Windows device or ends in a dot. No model is accepted or refused differently by
  the publisher.
- The package states the Typst release it needs in `package.json`'s `engines`, beside Node.js's floor, and the
  publisher reads it from there. The operations reference gains a table of what the publisher needs, written
  from those and the bundled Archify's manifest, and the other documents point to it instead of naming versions.
- A delivery's files stand in one table, `src/delivery.json`, with their names, when each is written and what
  it holds; `src/names.mjs` takes every name from it, and `tools/docs/references.mjs` writes the operations
  reference's table of a delivery's files from it, now with a column for when each is written.
- CI runs Mise 2026.11.14, which `jdx/mise-action` v5.3.0 installs in the GitHub jobs; the GitLab Linux job checks the 2026.11.14 binary against the checksum Mise publishes for it.

## [0.20.0] - 2026-11-26

### Changed

- **Breaking:** each part of the edition's index is a short paragraph of its kind, details, relations and
  files, the other parts' names and the files as links; a card's title on a plate links to its part's
  paragraph, no longer to its first file. The index takes more pages.
- The reader file writes each of the guide's figures as text under its line: parts and the lines between them,
  a flow's steps, a sequence's messages, entities and types with their fields, a tree, dates and spans. Steps
  that walk a figure stand with its items once, and a citation of a figure's item is a footnote.
- **Breaking:** the reader file is a document in the model's language: its items, lines of facts and head use
  the language's words, and ids, paths, property names, values and units stay code as the data holds them. The
  guide follows as prose, written from Archify's own parse of the draft, its citations as footnotes; the draft
  byte for byte leaves the delivery, and a draft Archify refuses is refused (`guide_unparsed`). The delivery
  format moves to 9.
- **Breaking:** a guide's dataflow and sequence files leave their rows and heights to the publisher: a
  dataflow takes rows in the patterns Archify's own examples use, the first Archify passes, and a sequence's
  messages stand 48 apart from 160 down. A file that sets a row or a height, or states a sequence's segments or
  activations, is refused (`page_diagram_publisher_field`); a stage of more than five nodes is refused
  (`page_dataflow_too_tall`).
- **Breaking:** a release no longer ships the Windows archives, `windows-arm64` and `windows-x64`; its mise
  declaration names Linux on ARM64 and x86-64 and macOS on ARM64. CI runs no Windows job: GitLab verifies
  Linux and macOS on ARM64, and GitHub those and Linux on x86-64; macOS runs on `macos-latest` on both.
- **Breaking:** a guide's diagram files state what their diagrams show and leave where it goes to the
  publisher. A guide whose files state a position, a size, a cell, a column, a layout, a width or gap, the
  course of a line, a workflow's phases or groups, or a repository is refused by a check as by a build
  (`page_diagram_publisher_field`), every field named. With `--repo` every file names the model's repository
  and revision, and the Forge and link mode the draft's `repo_provider` and `repo_link_mode` name. `archpub
scaffold guide` writes its diagrams without them. Remove these fields from a guide's files before building
  it with this version.
- A guide's workflow may state its lanes, nodes and edges without a column: the publisher sets each step in
  the column its edges give, a hand-off between lanes in one column. A workflow that needs more than the six
  columns Archify draws is refused (`page_workflow_too_wide`).
- A guide's entity-relationship or class file may state its items and relationships without a row or a column:
  the publisher lays it out on a grid, each domain filling a rectangle, choosing among two to four columns by
  Archify's route measures. A domain no grid can hold is refused (`page_diagram_unplaceable`).
- A guide's architecture file may state its parts and connections without a position: the publisher lays it out
  as it lays out the generated page's diagrams, choosing among Archify's own layouts by what a reader misreads.
  Over the 22 published architecture files, routes a reader misreads fall from 22 to 3 and misread labels from
  51 to 4 (`docs/research/page-figures.md`). A file that places anything is drawn as written.
- `docs/reference/terms.md` lists each concept the product names, its word in English and Chinese and the keys
  that use it; a test holds the product's words to it. Three words changed to it: the English index and reading
  note say "component", as the page does; Chinese says 固定提交 for the pinned commit throughout; and a plate's key
  names the boundary by its name alone, and the context without "for reference", in Traditional Chinese, Spanish
  and Korean, as English and Simplified Chinese have since 0.16.0.

## [0.19.0] - 2026-11-25

### Changed

- The bundled Archify is 3.3.0, its latest stable release, taken whole from the official archive and now licensed
  under Apache-2.0, whose LICENSE and NOTICE travel with it. A page is drawn by 3.3.0: its diagrams are redrawn, and
  it gains Archify's footer panel, a GitHub star prompt and a feedback menu, which a draft's `@meta
feedback_links=false` turns off; no text of a page is lost, and the edition, its figures and the data are
  unchanged.

### Fixed

- A plate's line back no longer refuses a model: where it would pass the margin it gives way to the overview's
  word, and then to none. 0.18.0 refused such a plate with `edition_text_wider`.
- A page Archify delivered while the plates' layout held the publisher is read: past Archify's 300 s limit a grace
  of 10 s follows, where the page could read as refused.
- A generated page runs beside the plates from its first run of Archify, where the layout waited for its candidate
  diagrams; a refused build or check reports once its page has ended, leaving no run or work file behind.
- A page kept in `ARCHPUB_ARCHIFY_ANSWERS` is kept by the publisher's own reading of it as well, so a release that
  reads a page differently asks Archify again.

## [0.18.0] - 2026-11-24

### Changed

- Three changes refuse a model an earlier release accepted: a view the stated overview does not reach
  (`overview_view_unreached`); an overview that fitted only with smaller notes (`overview_too_tall`); a plate
  whose figure keeps the full body and whose summary needs more than three lines in its head, or finds its head
  too narrow (`edition_reading_too_long`), where the summary was left out before.
- The queue's item `edition-map` is finished: on all twelve published editions every plate links back to the
  overview and prints its answer, and every view is reached from the overview (82 plates).
- An edition that sets a stated overview refuses with `overview_view_unreached` a view that nothing on the
  overview names, where a check had only warned: the overview is the edition's map.
- A fact is stated once a page: the cover states its date in its byline only, and the overview states its commit
  and date in its foot only.
- Every plate prints its answer: where the figure keeps the full body and no summary stands above it, the view's
  summary stands in the plate's head, right of the title and the question, three lines at most.
- A plate's head links back to the overview: after the question, the overview's element that names the plate's
  view, or the overview by name where that element bears the plate's title.
- The overview keeps three sizes when a page runs long: the closer spacing narrows only the gaps, and notes and
  texts no longer drop a size. A statement that fitted only with smaller notes is now refused with
  `overview_too_tall`, naming its first block that does not fit; the publications shortened the four overviews
  that did, two works in both languages.
- The queue's item `performance` is finished: a build of ETHOS's Chinese edition took 33 s on 2026-11-23 and 397 s
  on 2026-11-18, each built alone, and the suite 98 s at two files where it took 140 s that afternoon. The largest
  cause left is Archify's run for the page, reported to Archify.
- A build starts its page's run of Archify once its views are planned, so the run goes on while the plates are laid
  out: ETHOS's Chinese edition builds about 16 % faster, with the same files.
- A channel's search stops counting an assignment's route defects once they show it has lost: ETHOS's Chinese
  edition builds about 12 % faster, with the same files.
- A build makes its page beside its edition: Archify's run for the page and Typst's for the edition no longer wait
  for one another.
- Where Archify's answers are kept, a generated page's delivery built without a checkout is kept too: the suite had
  asked Archify 175 times,
  63 s of its 140 s, mostly to deliver pages it had delivered before.
- CI keeps Archify's answers between runs: in the tool cache on the guests, and in GitHub's cache on its hosted
  jobs, where `npm run check` had asked Archify anew in every job (26 min on Windows ARM64).
- GitHub runs no workflow for a push of `dev`, as GitLab runs no pipeline for one: each Forge verifies a commit once,
  on its proposal branch. Every other branch and every tag still runs.
- The suite keeps Archify's answers between its runs on a machine, for a week: a run with them took 130 s where
  one without took 240 s, and started Archify 138 times instead of 4332.
- `npm test` runs as many test files at once as the machine's cores carry, two at least and four at most
  (`tools/test/suite.mjs`): four on an eighteen-core host, where the whole suite took 156 s against 250 s at two.
- The queue's item `performance` stands before the open rest of `edition-map`: this publisher's proofs took 13.0
  hours in the seven days to 2026-11-22, and every repository's heavy work waits for the slot they hold. The item
  `one-source` is finished; the publisher accepts a model that states a template its address implies.
- The Linux job of the GitLab pipeline keeps Chromium between jobs, in the tool cache, as the other platforms do.
  It had fetched 198 MiB in every job since the lockfile's Playwright left the image's release on 2026-11-10.
- GitLab runs no pipeline for a tag or a push of `dev`, a trial the owner approved on 2026-11-22 and measured
  again on 2026-12-06: `dev` is published only at a commit that a proposal branch's pipeline has run with the
  same commands, and a release commit is verified when `main` moves. A release first runs one protected
  pipeline of `dev`. GitHub runs as before.
- The house tokens of `src/house.json` hold the seal's cinnabar, which the colophon page and the palette check
  read, and the dash of a planned and a retired row's sample in the key, which the house class reads. They no
  longer state the body's box, which `src/house.mjs` derives from the page and the edition for the plates, a
  plate's frame in the data and the tests, nor what only the tests and the line reference read: the widths and
  levels the trials measured, now the tests' record of them, and each row's channel, which follows from its
  values, question and page, which the reference page states. A test refuses a value of the tokens written
  again and a key of them that no file of the source reads. No page, image, figure or file a delivery lists
  changes. The manifest's digests of the class's inputs, `edition.house` and `overview.house`, change: they
  cover the edited class and tokens.

## [0.17.0] - 2026-11-22

### Added

- A model whose `repository.url` is an `https` address on GitHub or GitLab need not declare
  `repository.browse`: the publisher derives the template the address implies, the address without a trailing
  `.git` followed by `/blob/{revision}/{path}` or `/-/blob/{revision}/{path}`, so its cards link to their files
  where they had no link. A declared template stands, and any other address implies none. A test refuses a
  bundled example, fixture or test that declares the template its address implies. No bundled example or
  published work changes.

### Changed

- The JavaScript reads the house tokens of `src/house.json` in one module, `src/house.mjs`, as one read-only
  object: the palettes, the page's width and margins and the faces' names are read from it where two modules
  parsed the file and four restated its values, and a test refuses a module that reads the file again or
  restates them. No delivered byte changes.
- The JavaScript names a delivery's files in one module, `src/names.mjs`: the manifest, the acceptance record,
  its signature, the colophon page, the delivered model, the image and figure directories and the four files
  named by the model's id, a page's name and a number in two digits, a plate's key, a revision cut to seven
  characters and the Typst version are taken from it where fifteen modules formed or restated them, and a test
  refuses a module that writes one again. No delivered byte changes.
- The JavaScript and the house class read the names they share from one table, `src/shared.json`: the files
  staged for the class and their directory, the name the edition attaches the model under, the five labels the
  class sets and the publisher queries, and what a plate's key begins with, where each was written on both
  sides; a test refuses one written again in either language. No page, image, figure or file a delivery lists
  changes. The manifest's digests of the class's inputs, `edition.house` and `overview.house`, change: they
  cover the edited class and drawing, and the table.
- The house class reads the measures it repeated as numbers from the house tokens of `src/house.json`: the
  pitch and the leading of text, the baselines of a page's head, a view summary's size and pitch, a key mark's
  gap and middle, and the weights of a rule, a hair rule and a ring. The overview's foot reads the edition's
  rule and foot, the colophon page takes the tokens from the class instead of reading them again, and the
  JavaScript that repeated the summary's size and pitch, the mark's gap and middle or the ring's weight reads
  them; a test refuses one written again. No page, image, figure or file a delivery lists changes. The
  manifest's digests of the class's inputs, `edition.house` and `overview.house`, change: they cover the
  edited class, drawing and tokens.
- The queue's item `page` says that a page carries each cited file once and is measured on the published works,
  and `docs/research/page-weight.md` records what makes up the pages 0.16.0 builds: 4 to 12 MB, of which a cited
  file repeated once per citation takes 21% to 52%.
- The queue's last item, `gallery`, says that the gallery is made by the publisher's command from the works a
  publications repository declares, so that it grows with them and nothing in it is listed by hand.
- The repository runs ETHOS 0.2.0-beta.11 instead of 0.2.0-beta.10, bound through the release's own declaration;
  0.2.0-beta.10 stays the rollback. The pipeline and the supply are unchanged.
- Third-party supply is held 24 hours in the repository's own configuration: Mise takes no tool younger than a
  day (`minimum_release_age = "24h"`) and npm no package younger (`min-release-age=1` in `.config/npm/npmrc`,
  which the Mise environment names as npm's user configuration). Under Mise, npm in this repository no longer
  reads a person's own `~/.npmrc`. No pin and no lock moves.

## [0.16.0] - 2026-11-21

### Added

- A delivery holds each plate's figure and its key alone, beside the images of its pages: `figures/NN-<view>.png`
  on a transparent ground, at the density of the widest page image, and `figures/NN-<view>.svg`, one document of
  shapes whose text is outlined glyphs. The manifest and the data record the two files in each plate's `figures`,
  the reader file names them on the view's line, `archpub verify` holds them to the manifest's digests and
  `archpub compare` reports one that differs under its plate, as both treat a page's image.
- An edition ends with an index: every part once, by name, followed by the numbers of the plates that draw it, each a
  link to its plate. Names stand word by word, a word in Latin letters or digits first, the rest as the model's
  language sorts them. The parts stand twenty lines a half at one pitch, in order, and a long index takes a further
  page. Under it stand the repository, the number of files read, the page and the data. The edition's page count
  includes it. The model reference says which address a model states for its repository: the one a reader can open.
- `SECURITY.md` says how to report a vulnerability and what counts as one, and `CODE_OF_CONDUCT.md` adopts the
  Contributor Covenant 3.0; `CONTRIBUTING.md` points to both and says which channels a release has to reach
  before it is finished.

### Changed

- The icons are generated from `lucide-static` 1.74.0. No plate of the bundled example, the LikeC4 shop or the
  publisher's own work in Chinese changes; each work's manifest records the new icon supply.
- The `minimatch` override moves to 11.0.9. It ships in no package.
- The pinned npm moves to 12.2.3 and OpenSpec to 2.1.0, which brings Vercel's `skills` installer as a development
  dependency, and CI downloads mise 2026.11.9 through `jdx/mise-action` v5.2.9. The LikeC4 supply follows its
  locked transitive moves, with remeda's vendored licence bound to 2.62.1, whose upstream text is unchanged.
- **Breaking:** A page's image is 3840 px wide unless `--png` names its widths, where it was 2400 px wide, and the
  image named without its width is the one at 3840 px: `--png 2400` writes `NN-<view>-2400.png`.
- The contents set the overview apart from the plates: its name, headed as the notes are and with no number,
  and its claim open the left half of the first page, a link to it, above the scope, the limits and the reading
  note. The rows are the plates alone, each
  a link, and name no page. A half takes ten rows at most, each a tenth of the body high in every edition and in
  order from the top, so a work of eleven plates or more takes further pages, each with its foot and the number
  of plates, and the page the rows end on is not filled; a continued page had no rows on its left and the first
  page lost its foot. The edition's facts no longer stand beside the rows,
  and the reading note names the index. A left half taller than the page refuses with
  `edition_front_too_long`, a part on more plates than an index page's lines hold with `edition_index_too_long`,
  and facts under the index that pass the page's margin with `edition_closing_too_long`.
- A line and the boundary's frame are broken by a gap where a relation's label or the boundary's name stands on
  them, and no rectangle of the page's colour is drawn there, so a figure reads on any light ground. Every plate's
  SVG changes by those rectangles and the clip path that takes their place.
- A plate's key says each entry in the fewest words, in all five languages: the commit's entry leads the age bands
  it dates (`last changed before commit @ 2026-11-17:`), a band is a bound and a unit (`≤ 7 d`, `7–90 d`, `> 90 d`),
  and the others read `file size 20 KB`, `cited files`, `to <part>`, the boundary's name and `outside`.
- A plate's page states its commit's date once, in its foot: its key reads `last changed before commit:`. A figure
  set alone has no foot and keeps the date in its key.
- The queue holds three more items before `performance`: `figures-alone`, a view's figure without its page on a
  transparent ground and as SVG; `page-figures`, the page's diagrams laid out by the publisher from files that
  place nothing; and `reader-file`, a reader file that reads well when rendered. `gallery` stands at its end, and
  seven items name what they had left out. The contract says which two readers a work's coverage is chosen for.
- A Linux job of the GitLab pipeline keeps its staged Mise release between jobs, under the release's own name:
  Curl resumes a partial file, fetches nothing where the runner holds the release whole, and has fifteen
  minutes, where every job fetched it anew within three. On 2026-11-20 the guest's network gave 0.2 MB/s and
  two jobs failed at that step before any test ran.
- The words an edition prints itself say what they stand for, in all five languages. The reading note says that a
  card's title links to the first of its files, where it named one file, and that the page gives sources for the
  claims, where it promised the source of every claim: a statement that names no file has none. The foot joins the
  commit and its date as the cover does (`at fbec6f9 · 2026-11-19`), where it set a comma between them. The licence
  under the editors is named as the edition's (`edition licensed under MIT`). In Chinese, Spanish and Korean the
  cover's label over the repository is the acceptance record's word (对象, 對象, Objeto, 대상), where it read as a
  topic, and a Chinese overview's build line reads 构建于提交 or 建置於提交. In English a narrowed plate lists its
  parts' files under `Files`, where the head read `Where it lives`, and the overview says `Built from` as the facts
  under the index do.
- The queue holds two more items, on the owner's requirement of 2026-11-20 that each fact have one source:
  `one-source` before the open rest of `edition-map`, for what the source forms more than once (a model's
  repository address, a delivery's file names, a plate's key, the labels the JavaScript and the Typst share,
  the house's measures), and `derived-references` before `performance`, for the model's vocabulary, the
  refusal codes and the reference documents' tables. `docs/research/one-source.md` records the census, and
  the model reference no longer names a version of the bundled icons, which it had one release behind.
- The tutorial takes the document role `tutorial`.
- A build spends less time routing a plate's channels: the check of one choice against the wires already chosen
  looks at the two label rows the two choices stand on and no longer lists a channel's rows for every question.
  A build of the ETHOS work in Chinese took 113 s where it took 397 s, alone on one core. No layout, plate or
  digest changes.
- A build asks Archify for its page once: the page is validated, written and checked in one run when it is
  prepared, where a build validated it and then delivered it. A page Archify refuses is validated on its own, so a
  refusal names every finding as before; a check validates and delivers nothing, as before. A build of a work
  with a guide is shorter by that validation, 5 to 9 s of 24 to 34 s on two published works. No delivered byte
  changes.
- Where the environment variable `ARCHPUB_ARCHIFY_ANSWERS` names a directory, each whole answer of Archify to a
  candidate diagram of the page is kept there, by the supply's digest, the Node.js and platform, the quality and
  the document, and read from there before Archify is asked; a path that cannot be made a directory refuses with
  `answers_unkept`. Without the variable nothing is kept outside the process. The suite names one directory for a
  run, and its test of the installed package names none.
- A build spends less time in the search of a plate's channels: what an option puts into a band is named once,
  before the search, where every assignment listed and serialized it; whether two choices fit is asked once a
  search, where it was asked at every assignment that held both; what two spans of a band are to one another is
  worked out once a pair, where each of up to 720 orders worked it out anew; and a wire segment carries where it
  reaches and which way it runs from where it is made, where every pair of segments worked them out. The twelve
  published works built together took 619 s where they took 970 s, on a busy host. No layout, plate or
  digest changes.
- The queue holds the item `performance`, first among the open ones, and `docs/research/build-and-suite-time.md`
  records where the time of a build, of the suite and of a pipeline goes.

## [0.15.0] - 2026-11-19

### Added

- Three research pages on the edition's figures: `docs/research/figure-language.md` maps the figure language by
  dimension, with what was studied, what the product draws and where each piece went;
  `docs/research/static-architecture-pictures.md` is the study of 2026-11-01; and
  `docs/research/figure-prototypes.md` records every prototype of 2026-11-11 to 2026-11-15 with what was kept and
  cut, beside 26 pictures.
- A test refuses a model schema that holds a property of position, and the queue's test refuses a Change of a
  queue item whose design names no page of `docs/research/`.
- `docs/research/`, the studies, measurements and records that decisions rest on, one page each in one form: letter
  height by viewing distance, text on projected pages, the layout of pages that are mostly text, tidiness built in and
  measured, links and outlines in the PDFs Typst writes, the record of the committee of 2026-11-15 on the edition's
  forms, the room-size fit of the works' views, and what the second hand-set proof showed. A page records and decides
  nothing; a decision in a Change's design names the page it rests on.
- `archpub --help` groups the commands by the role that runs them, the author, the reviewer and the publisher, with
  `skill` and `help` under `Every role`; every help lists `--json` among its options, and an option a command cannot
  run without stands in its usage line and is marked as required; `archpub help [command]` prints a command's help. A
  mistyped command or option names the nearest one.
- A `check` or a `build` whose standard error is a terminal draws the step it is at there. With `--json`, or when
  standard error is a pipe or a file, it draws none, and standard output holds the same bytes either way.
- `docs/reference/command-line.md`, a reference of what the command prints: its help and usage errors, exit statuses,
  `--json` results, reports and progress. The operations reference keeps what each command does.
- `archpub compare <delivery> <delivery>`, under the reviewer's heading of the help, reports which files of two
  deliveries differ in bytes: each plate with a page image that differs, by its number and views, and apart from the
  plates the files of the whole edition, the manifest among them. It checks each delivery against its own manifest
  first, writes nothing, and exits with status 0 whether or not the deliveries differ. With `--json` the result holds
  `identical`, `plates` and `files`, each file with its SHA-256 in either delivery. An acceptance record, its
  signature and the colophon page are not compared.
- The weights and patterns of relations' lines, of the two statuses and of the system boundary are one table, the
  `lines` section of `src/house.json`, which the figure, the key and the tests read and the new reference page
  `docs/reference/lines.md` shows. A model cannot name or change a value of it.
- A build or a check warns `line_row_untested` when its plates draw a planned or a retired part or relation: no work
  has yet tested those two patterns on a screen. It warns `citation_count_touches`, with the plate and the relation,
  when a relation's count of cited files finds no clear place along its line; the plate is still built.
- **Breaking:** every delivery holds three more files at its top, whichever media it carries: `model.json`, the model
  the build read, byte for byte; `<model id>.json`, the pinned edition as data, with the work, the pin, the views,
  every component, relation and group with its origin, every measured fact, one evidence table and each plate's
  record; and `<model id>.md`, the reader file, which states every statement once under its id with its files and
  facts, in the model's language, and ends with the guide's text, unchanged. The manifest lists them among its
  artifacts, so `verify`, `accept`, `compare` and `publish` cover them. The print edition, its images and the page
  are the bytes they were. The new reference page `docs/reference/data.md` describes the three files.
- The data's evidence table holds each path the model claims or cites and each path the guide cites once, with its
  state, digest, size, last change, owner, the relations that cite it and the line ranges the guide cites in it. With
  `--repo`, the paths only the guide cites are read at the pin; they are not counted among the files read.
- A plate's record in the data holds its data face: each component, group and relation the drawing reports it drew,
  with its box or the stretches of its line in the plate's drawing space, beside the plate's page, images, the frame
  of its figure on the page and its scale.
- The diagrams of a guide are matched to the model: a node to the components that own the files it cites, a
  connection to the relations between them. The data lists the matches and what matched nothing; nothing is refused.
- `archpub check --json` carries `data`, the counts of what a build would write: statements by type and as `cited`,
  `unchecked` and `uncited`, facts, paths and cited ranges of evidence, each plate's face and a guide's matched
  figures. The report prints them as a `Data` group.

### Removed

- **Breaking:** The overview composition. A model whose `overview` names a Typst file is refused with
  `model_overview_composition_retired`; the composition's staging and its refusals `overview_composition_missing`,
  `overview_composition_invalid` and `overview_import_refused` are gone, and the manifest and the data record the
  statement's SHA-256 in place of the composition's path.
- `docs/research/`, seven pages and 22 captures that described designs earlier releases replaced; the product
  contract now states the one boundary they alone held, what the publisher is not.
- The 36 Changes archived before 0.4.0, which specified parts that no longer exist, an unused CI image recipe and
  the format-selection policy whose only rows were the research captures. Git keeps all of them.
- The warning `marks_fallback` and the refusal `marks_need_files`. A build without file facts draws its parts without
  strips, which is no fallback to warn of, and no model asks for strips.

### Changed

- The publisher's own Chinese words read as written Chinese, not as translated English: the pinned commit is 固定的提交,
  the guide 导读, the delivery 交付物, the print edition 图册, the reviewer 审阅者 and the licence 许可证; the reader file's
  legend is 标记说明, and a part without files says 没有所属文件. Simplified and Traditional Chinese alike.
- The overview is the edition's map. A step, a station, a branch, a spur or a block of the statement may name in
  `view` the view that enlarges it: the page sets that view's plate number after the name, in the print edition a
  link to the plate's page; a view the model lacks is refused, and a check warns with `overview_view_unreached` of a
  view that nothing on the overview names. A note or a text of the overview on more than one line is justified. In a
  measure of twenty ems or more it is justified to its column, as the edition's prose is: a text in Chinese line by
  line, broken where its loosest line opens least, and there a line that would open more than three tenths of an em
  at each place, or has no place to open, stays as set, and a check warns with `overview_line_loose`. In a narrower
  column a text is a block of its own width: an English text is a caption on lines of nearly one length, justified
  to that width where its words allow; a Chinese text keeps its lines and is justified to its own longest line
  within a tenth of an em at each place, with no line before the last left to one character where the same lines
  hold it otherwise, and no check asks for it to be reworded. Every text begins on a module of 8 points and every baseline of a row stands on
  half lines, so no two edges or lines nearly meet; a fork that ends a course hangs each branch on a stem. The
  height an overview's rows leave is shared between them, so the page is full.
- The product contract's end state says what each of the three carriers is for: the landscape edition for a room,
  the portrait edition for one reader, the page in a browser for a reader who questions and checks, on one spine.
  The queue gains `edition-map` after `overview` and moves `compositions` before `portrait-edition`;
  `docs/research/edition-carriers-committee.md` records the committee whose design the owner took.
- **Breaking:** The publisher draws the overview from what the model states of it, as it sets the title and contents
  pages: a claim and a lead; a course of steps with their stations, forks of siblings with no order, stretches on
  parallel tracks counted or named, spurs beside it, labelled stretches, lines between points and a text; and blocks of further courses, lists, tables, groups of lists
  and headed texts, in the order stated, none with a position. The course runs across the first band, each step as
  wide as what it holds; the blocks follow in halves and thirds chosen by measured height, headed texts stated
  together share a cell, and a long list of short items stands in two columns. A page too tall for the house's
  spacing is set closer, and one too tall for both is refused with `overview_too_tall`, naming the first block that
  does not fit, and a text that lies under one of the page's lines or rings is refused with
  `overview_text_over_line`. A station is a ring and no mark without a meaning is drawn.
- The product contract says that no input states where anything stands, and that an overview composition, which
  its author places by coordinates, stays only until the publisher draws the overview from the model. Its
  Evolution section states the end state the queue leads to, and the items `composable-parts`, `compositions` and
  `carriers` are worded against it.
- The product contract says what the edition and the page are each for, and that each medium draws its own figures;
  the edition's landscape pages are made to be shown as slides. Its queue orders the open items by the dimensions of
  the edition's figure language: parts that compose, a portrait edition, compositions, carriers, palette and style,
  and the page. The items on a sample book set by hand, statements in the model and pages by question leave it, with
  the rule against new palettes, styles and compositions.
- The icons are generated from `lucide-static` 1.73.0. The bundled example, the LikeC4 shop and the
  publisher's own work in Chinese build the same bytes as before.
- The browser tests run on `playwright-core` 1.65.1, which installs Chromium 159.0.8154.6. No
  delivered byte changes.
- **Breaking:** a plate's key names its middle age band by both its bounds, in all five languages: "over 7 and
  within 90 days of the commit", where it said "within 90 days", which is as true of a file of the newest band. A
  reader of another origin took the two dyes for overlapping spans. Every plate's key text changes.
- **Breaking:** the boundary's name starts on the text edge of the cards under it at every type step, where it
  stood at an offset of its own and up to 8 px left of their names.
- **Breaking:** a plate's key says what its marks measure and no more, in all five languages: a strip's length is the
  size of a part's files, where it said the code a part owns, and the number beside a relation counts the files the
  relation cites, where it said source files. The publisher measures the bytes of every file a part owns, of any
  type. The words of a measure are kept under the property of the fact they speak of, and a test holds them to the
  catalogue of facts. Every plate's key text changes; no figure and no measure does.
- **Breaking:** where an edition draws strips a relation's cited files are written as a number near its source, and
  ticks are no longer drawn. Readers of the roadmap's first trial read a number right 54 times in 54 and ticks 88
  times in 162.
- **Breaking:** relations into a view's hub are drawn twice as heavy, still in the oldest dye, and end inside an
  arrowhead 1.45 times as large; a planned relation into the hub is heavy too, and a retired one is unchanged. Colour
  alone no longer tells the hub's lines apart. The key says "heavy lines lead to" the hub, in the five languages.
- **Breaking:** a plate's key holds the sample of a line's row exactly when its figure draws the row, and the samples
  of the hub's line, the count and the boundary are drawn at the plate's own weight, size, dash and gap. The key mark
  `ticks` is replaced by `count`.
- **Breaking:** every plate's page picture changes. A figure was placed so that Typst's PNG export left out one column
  of its pixels, at the delivered widths on the figure's middle, and at 2400 px one row: a line standing there was
  drawn at a third of its weight, and at 960 px not at all. The figure now stands in a square canvas at the page's
  origin, so the picture keeps every column and row at any width; the page and the figure keep their sizes, in the PDF
  too.
- A delivery that does not match its manifest is refused by name: `accept`, `verify` and `publish` say which
  delivery's files differ and which `manifest.json` is not JSON or no delivery's. The refusal codes are unchanged.
- The developer tools move to their newest stable releases: Prettier 3.10.1, ESLint 10.15.0,
  markdownlint-cli2 0.24.1 and knip 6.45.1, with the `glob` and `minimatch` overrides at 14.0.6 and
  11.0.8. None of them ships in the package, and Prettier 3.10.1 reformats no file.
- **Breaking:** the text a command prints without `--json` is new: the help, the result of every command, refusals and
  usage errors. A result is a report with one marked line per fact, `◆` passed, `▲` needs attention, `■` refused and
  `●` noted, under a heading for each group, and it ends with the command to run next; a refusal names the model or
  the delivery it was given and lists each problem on a line with its path. A plate that misses a balance gate names
  what was measured and its limit, and the components and relations no view draws or no file backs are named. No line
  but the last is wider than the terminal: a longer value or title continues beside the guide, and a path inside the
  working directory is printed relative to it; the command to run next stays one line, so that it is copied whole, and
  after a check with `--repo` it names that checkout. Nothing that parsed the old sentences will match. The `--json`
  results, their fields and the exit statuses are unchanged, except that a usage error's `message` is now commander's,
  as in `unknown command 'chek'` with `(Did you mean check?)`; match its `code`, which stays `usage`.
- The command line is built on commander for commands, options, help and usage errors, and on clack for reports and
  progress, with fast-wrap-ansi and fast-string-width to fit a report to the terminal. The package declares the four
  as dependencies and bundles them with the three packages they depend on, so
  the npm package and each release archive stay self-contained; an archive carries each bundled licence in
  `archpub/licenses/`. Only modules under `src/cli/` may import them, which a test holds.
- The product contract holds the roadmap as one queue, and a test holds every Change to its order: a proposal
  ends with the queue item it serves, or with `maintenance`.
- The README says what the check proves: that the files a part claims and a connection cites exist at the
  pinned commit. The contract states the roles a work passes through, which any holder able to do the work
  may take; the documents, the Skill and the schema name the reviewer and the editors where they named a person.
- The headings of the alpha releases below no longer link anywhere: their links led to a private address. A test now
  refuses a tracked text file that names a private IPv4 address.
- The repository runs ETHOS 0.2.0-beta.10 through its published release declaration, with 0.2.0-beta.9 kept as the
  rollback. The format-selection policy returns with one row: the two received house-font licenses are immutable
  carriers whose bytes the supply check verifies, because 0.2.0-beta.10's format selection does not yet leave
  received files alone; the row goes when the repository binds a release that does. The publisher's behaviour, model
  format and manifest do not change.
- The facts a plate draws that its author did not state are measured in one unit, `src/facts`: a part's owned files,
  their bytes and each file's share and age band, the bytes of the edition's largest part, the pin's date and release,
  the number of files read, the files a relation cites, a view's hub and the age bands it shows. The plates, the
  edition's record and the page read that layer and measure nothing, which a test holds; the pin's date and time are
  read once. No delivery changes: an edition built before and after is the same bytes, and the manifest and the result
  of `archpub check --json` keep their fields.
- **Breaking:** the manifest is version 8. It names the model's file, the data's file with its counts under `data`
  and the reader file with its size and number of statements under `reader`; `sources` holds the binding's `state`
  and the `count` of its files. `sources.records` and `evidence` are gone from it: read `evidence` of
  `<model id>.json` where `sources.records` was read, and its `statements` where `evidence` of the manifest was read.
  A delivery of an earlier release keeps verifying, comparing and publishing; `archpub compare` of one with a
  delivery of this release lists the manifest and the three files the earlier one lacks.
- **Breaking:** a model that names a guide has the guide read for every medium, since the reader file carries its
  draft and the data its citations. A guide that is absent now refuses a build or a check with `--media edition`,
  with `guide_missing`, where it was refused only when the page was built.
- **Breaking:** with `--repo`, a build or a check refuses with `guide_file_missing` a guide's citation of a path that
  is no file at the model's revision, whichever media it delivers; only Archify refused it, with `page_refused`, when
  the page was built. Without `--repo` the path's row of evidence is `unverified`.
- **Breaking:** a build or a check of a model whose id is `model`, `manifest`, `acceptance` or `colophon` is refused
  with `delivery_name_taken`: its data or its print edition would take the name of another file of the delivery.
  Nothing refused such an id before; a model named `colophon` built, and `verify` and `accept` then reported
  `delivery_changed`.
- A build or a check refuses, before anything is written, with `reader_ids_differ` when the statements the reader
  file lists are not the model's, with `data_face_differs` when a plate's face is not its view's statements, and with
  `projection_fact_unknown` when a plate, the reader file or the generated page holds what the data lacks.
- **Breaking:** every part is drawn as one card, and every plate of every edition changes. From its top a card holds
  its part's name, the strip of the files the part owns, a caption of the kind's icon before the kind's label with
  the number and size of the files, and the part's details. A part that owns no file has no strip and no count,
  where a strip plate drew a short dashed outline; the card's outline tells the part's status and its ground whether
  the part lies inside the repository. On a plate with a card too narrow for its caption on one line every count
  stands under its kind, so the captions of one plate have one form. A relation's label is set in the regular weight
  on every plate, where a card plate set it in the heavy one. A part was drawn either as a strip or as a card, so a
  plate showed what its parts measure or their kinds' icons and details, and never both.
- **Breaking:** `edition.marks` is retired, and `edition` holds a palette alone. A model that names `marks`, with any
  value, is refused with `model_field_retired` at `/edition/marks`: remove the field. A build that reads no checkout,
  or a model that claims no files, draws every card without a strip and raises no warning of it.
- **Breaking:** a plate is composed for cards without their details, and its cards set every detail only when the
  view lays out with them in the same width and height, at the same type step, with no more crossings and, at equal
  crossings, no more route defects. A strip plate set each part's first detail and a card plate every detail. The
  manifest records in a plate's `composition`, as `details`, whether its cards set them; the data and the reader
  file hold every detail as before.
- **Breaking:** an edition's largest part is drawn 320 px long, and 208 px when one of its views cannot hold its
  strips at 320 px, where the lengths were 360 and 240 px: a strip stands within its card's padding, and a row of six
  parts that held its strips bare holds them in their cards.
- **Breaking:** a plate's key lists no kind, since each card names its kind beside the kind's icon. It holds what the
  figure shows and a card does not say where it stands: the age bands with the pin's date, the scale bar, the count,
  the hub, the boundary, the statuses and the ground of a part outside the repository. A neighbour that a group's
  view shows for context stands on that ground too, and the key says of it, in words of its own in the five
  languages, that it lies outside the group; it said "outside it" of both.
- **Breaking:** the manifest's `style` records no `marks`. The manifest stays at version 8.

### Fixed

- The research pages state their numbers, times and attributions as an independent review of 2026-11-16 found
  them: a number that was derived again says from what, one whose source could not be traced says so, a pick or a
  preference of the owner's is called that, and a ruling of the committee of 2026-11-15 is named as its chair's.
  Six pages say under their title which rulings they report were withdrawn on that day. `README.md` and the
  tutorial no longer say that a first work takes about fifteen minutes, which nobody had timed.
- With `--repo`, a build or a check refuses with `source_read_failed`, naming the file, a file in a component's scope
  or cited by a relation that it cannot read at the model's revision. A checkout that lacked the file's object, as a
  partial clone does, recorded the file as `verified` with the digest and size of the word `missing`; a file whose
  name holds a line break was read as two names and recorded as `verified` with the bytes of another file. A record
  is `verified` only when the file's own bytes were read.

## [0.14.0] - 2026-11-14

### Changed

- In an edition whose language is written without spaces between words, Chinese in either script, a part's details are
  set as a justified paragraph is, on strip and card plates: they break wherever the script allows, inside a list's
  item as between two, a last line takes the unit before it rather than hold one character alone, and each line except
  a detail's last is spread to the measure the details wrap to, so a part's details share one right edge as the
  edition's readings do. A line whose slack is more than a tenth of an em for each place it opens, such as one broken
  before a long word, stays flush left. Details in English, Spanish and Korean editions stay flush left with their
  items whole.
- In such an edition a part's details are filled by the width Typst sets their lines in. A line of Han and letters
  was measured in the CJK face alone, which is wider, and broke about a character early; it now holds what its
  measure takes. A strip part's counts end at its box's edge for the same reason.
- The engine measures Source Sans 3 and Source Serif 4 with their own pair kerning, as Typst sets them, so most runs
  of letters measure a little narrower, in every language. A part's box may move by a step of the grid, and a plate
  that only just could not take a larger type step, or set a tier on one row, may now do so.
- The README's plate is built by 0.13.1, which justifies a plate's reading; it showed a 0.11.0 plate.
- The install guide says that mise holds a release back for its first day and how to take the newest at once, and
  names the Homebrew formula and the npm package.
- A plate's key is set by its baseline, at 850 points on every plate, and each of its marks is centred on the middle
  of the label beside it. Marks stood on an edge 2 points below the baseline, so a band sat 2 points under its
  label's middle and the hub's line 6, like an underline; and the key's tallest mark decided where its text stood,
  846 points on a strip plate and 849 on a card plate.
- A strip plate's key shows the hub by a line of the plate's own weight that ends in its arrowhead, and names the
  mark: `dark lines lead to Supplies`, where it read `draws on Supplies` beside a bare stroke.

### Fixed

- An edition whose figure text holds letters Typst kerns apart, as `format: (json)` or `package.json`, is no longer
  refused with `edition_text_wider`. The font reader does not read the lookups where the house faces keep their
  kerning, so the engine measured such a run narrower than Typst set it.
- A plate's key longer than the body is wide ran past the margin and off the page. It now breaks between two entries
  onto a second line, the two set about the key's line, and a key that needs a third line, or holds an entry wider
  than the body, is refused with `edition_key_too_long`.

## [0.13.1] - 2026-11-13

### Security

- Development, CI and the release archives run Node.js 26.13.1, a security release of the Node.js 26 line. The
  archives carry the Node.js runtime the lock pins, so this release is how readers of the archives receive it.

### Changed

- The repository runs ETHOS 0.2.0-beta.9 through its published release declaration, locked like every other tool,
  with 0.2.0-beta.6 kept as the rollback. The publisher's behaviour, model format and manifest do not change.

## [0.13.0] - 2026-11-13

### Added

- A model may choose how its print edition draws its parts and in which palette, in an optional `edition` object:
  `marks` (画法), 条带 `strip` or 卡片 `card`, and `palette` (配色), one of 靛蓝 `indigo`, 柿漆 `persimmon`, 松烟 `soot`
  and 铜绿 `patina`, or one of its own. A palette of its own is held to contrast, chroma, lightness and hue rules, its dye steps turning
  through at most 60° of hue, and refused with `model_palette_rejected` at the colour that fails, with its measure
  and the bound. The reference gives two traditional palettes that pass them as examples.
- With `strip` marks, the new default, each part is a strip as long as its code on one scale for the edition, with
  one segment per file it owns, sized by the file's share of its bytes and dyed by its age band; every strip has one
  thickness, and no strip is shortened to fit: a view's columns are at least as wide as its longest strip. The
  largest part is 360 px long, or 240 px in an edition one of whose views cannot hold its strips at 360 px. Every
  edition uses the same age bands, changed within a week, within three months and earlier, counted
  back from the pin. Each relation carries one tick per file it cites, up to five; the build checks that a cited file
  exists, not that it proves the relation. The relations into a view's hub are drawn in the oldest dye, and a strip
  plate's key shows the age bands with the pin's date, a scale bar and the ticks.
- `archpub accept` sets a colophon page, `colophon.pdf`, beside the delivery: one page in the edition's size and
  language with a round acceptance mark in cinnabar, the publisher's word for accepted and the date on its rim and the
  reviewer's name across its band, and beside it an acceptance slip naming the reviewer, the time in UTC, the subject,
  the commit, the manifest's SHA-256, the signing key or "Unsigned" and the note, with the sentence that acceptance
  records who accepted which bytes and when and does not certify that the architecture is correct. No artifact of the
  delivery changes. A long name wraps to two lines inside the band before it shrinks. `--seal-name` sets another name
  on the mark; a name with a character no house face draws is refused with `acceptance_name_unset`, and one that does
  not fit the band with `acceptance_name_too_long`.
- `archpub accept --sign <private key>` signs the exact bytes of `acceptance.json` with `ssh-keygen -Y sign` in the
  namespace `archpub-acceptance` into a detached `acceptance.sig`, and the record names the key's fingerprint; a key
  ssh-keygen cannot use is refused with `acceptance_sign_failed` before anything is written.
- `archpub verify <delivery> [--allowed-signers <file>]` checks every artifact against the manifest, the acceptance
  record against the manifest and the colophon page, that `acceptance.sig` is present exactly when the record names a
  signer, and with allowed signers the signature for the reviewer, and refuses at the first link that fails.

### Changed

- **Breaking**: the manifest is version 7. Each cited file records its size and the date of its last change at the
  pin, and its `style` records the edition's marks, the palette's id or `custom` with its Chinese and English names,
  its resolved roles, and with strips the age bands' spans, the pin's date and the length its largest part is drawn
  at. Every default plate changes: a build that reads a checkout draws
  strips in indigo; one that reads none, or a model that claims no files, draws cards and warns `marks_fallback`,
  and a model that names `strip` without them is refused with `marks_need_files`. A model that wants cards sets
  `"edition": {"marks": "card"}`; the plates of 0.12 are not reproduced. On strip plates relation labels are set in
  the regular weight.
- An overview composition is set in the edition's palette: `green` is the palette's oldest dye and `ochre` its
  accent.
- **Breaking:** the acceptance record is an [in-toto Statement v1] whose subjects are `manifest.json` and
  `colophon.pdf` by SHA-256 and whose predicate, `https://github.com/HengYangDS/architecture-publisher/acceptance/v2`,
  names the reviewer, the optional seal name and note, the time of acceptance, the model and the optional signing key.
  `verify` and `publish` refuse a record of an earlier release with `acceptance_version_unsupported`; remove it and
  accept the unchanged delivery again. Published versions keep their records.
- `publish` copies the colophon page and any `acceptance.sig` with the delivery and refuses a page that is not the one
  the record names. A record that is not an acceptance Statement or names another manifest is refused with
  `acceptance_invalid` or `acceptance_manifest_mismatch`; `publish_unaccepted` now means only that the delivery has no
  record.
- The edition's foot names the commit as 提交 in Chinese and 커밋 in Korean, no longer 修订, 修訂 or 리비전.
- The specifications are validated with OpenSpec 2.0.0, which keeps the workflows and the validation; its
  changes to agent skills and slash commands do not apply, as the repository configures no OpenSpec tool.

## [0.12.0] - 2026-11-12

### Added

- `archpub <command> --help` prints that command's usage, what it does and the options it takes, and a usage error
  answers with the command's own usage. The usage block is derived from the command table.
- `archpub skill` prints the agent Skill that ships in the package and every archive. The Skill describes the print
  edition, the overview, the guide, re-pinning and acceptance, and a test holds every command, option and refusal
  code it names to the source.
- A model may name its `$schema` for its editor, and an unknown field names the nearest field of its object, such as
  `is not a model field; did you mean label?`.
- `check` and `build` warn with `repo_unused` when `--repo` names a checkout but the model claims and cites no file,
  so none is verified; results carry `warnings`, and text output prints each on its own line.
- Release archives for Linux and Windows on x86-64, verified by GitHub's CI on `ubuntu-24.04` and `windows-2025`, so a
  release has five archives. `mise use -g github:HengYangDS/architecture-publisher` installs the one for the machine.
- A tag publishes the package to npm with provenance through GitHub's OIDC once the protected jobs pass, when the
  repository variable `NPM_PUBLISH` is `enabled`; the package names its repository.
- A tutorial, how-to guides and a glossary. The README shows a plate, installs in one line and lists the published
  works; CONTRIBUTING gains a path for outside contributors, a private vulnerability report and a conduct section; issue
  forms and a pull request template join the repository.

### Changed

- Every reading of the print edition is justified like its prose, hyphenated in the model's language: a summary beside
  a figure is no longer set flush left in a column under 24 ems, and a summary above a figure is justified within 32
  ems when that takes no more lines than the engine reserved, and otherwise keeps the engine's lines, flush left.
- `check` counts one view in the singular, and the package's description names the print edition.

## [0.11.0] - 2026-11-11

### Added

- A view whose figure wires worse at 80 percent of the body keeps the full width and sets its summary above the
  figure, when the figure wires no worse in the height left below it: at 17 points of Source Serif 4, flush left
  within 32 ems in the title's column, without the heading for where each part lives or the paths. `archpub check`
  and the manifest record such a plate's reading as set above the figure. On the six published works, 16 of the 21
  plates that left their summary out set it above the figure; plates that set it beside the figure are typeset as in
  0.10.2.
- The engine breaks a summary above its figure as Typst sets it, with a quarter em between Han and the letters and
  digits beside it and full-width marks at half their width at a line's ends and side by side. It reads no kerning
  from the faces, so a line of Latin text can break a little earlier than Typst would; a line Typst sets wider than
  32 ems is refused with `edition_text_wider`.

### Changed

- The development and CI supply moves to the latest stable releases public for a day: knip 6.44.2, lucide-static
  1.70.0 and playwright-core 1.65.0 with their transitive updates, and the CI's mise 2026.11.5 with
  `jdx/mise-action` 5.2.7. The bundled icon artwork follows Lucide 1.70.0: 30 icons are added and none is removed.

## [0.10.2] - 2026-11-09

### Fixed

- A plate whose summary and paths are taller than the body sets its summary alone, without the heading for where
  each part lives or the paths, where 0.10.1 refused the edition with `edition_reading_too_long`. A summary alone, or
  paths beside no summary, taller than the body is still refused, since text is never shrunk. Plates whose readings
  fit are typeset as in 0.10.1.

## [0.10.1] - 2026-11-08

### Fixed

- The overview's masthead in the print edition sets its build line in the model's language, as the contents page
  does: a Chinese edition reads 构建于 and the revision, where 0.10.0 printed "As built at". A model that pins no
  revision gets no build line, where 0.10.0 printed a bare "As built at"; the overview checked alone keeps its
  English line.
- A cover title that holds Han, Kana or Hangul text and is wider than its column breaks at the space whose two lines
  both fit and whose wider line is narrowest, or else into lines of balanced width, so no line holds one character
  alone: 数据部门工作指南 is set as 数据部门 and 工作指南, AIGW 客户端投影 as AIGW and 客户端投影. Titles in other
  scripts break at their spaces as before.

## [0.10.0] - 2026-11-08

### Added

- The print edition: `<model id>.pdf`, typeset by Typst 0.15.1 with the house class. A title page of the work's name,
  question and summary over a byline of its release, editors, licence and publisher; contents that link to every page
  beside the edition's facts, scope, limits and a reading note; the overview set in place, its text still text; and
  one plate per view under a frame shared by every page, with a key of what it shows. Plates set their text live in
  Source Sans 3 and Noto Sans CJK SC, card titles link to the file each component was read from when the model names
  `repository.browse`, and the PDF conforms to PDF/A-3a and PDF/UA-1 with the model attached. Text Typst would set
  wider than the engine measured it is refused with `edition_text_wider`, and a plate title longer than its line with
  `edition_title_too_long`.
- Model version 3 names `editors`, each with an optional URL, a `license` as an SPDX expression and
  `repository.browse`. `archpub migrate` converts version 1 and 2 models, and refuses `attribution_not_migrated` until
  a model's editors are declared beside its attribution.

### Changed

- A delivery is named for its work: `<model id>.pdf`, `<model id>.html` and, in `images/`, `00-overview.png` and
  `NN-<view>.png` at 2400 px and `-<width>` at other widths. `--media` takes `edition` and `page`, `--png` names the
  edition's image widths, and the manifest is version 6, recording the edition, its plates and the date that dated it:
  the revision's commit, `SOURCE_DATE_EPOCH` or the time of typesetting.
- Each view is composed alone as a plate for the edition's body and admitted when some composition lays it out; a view
  none does is refused with `plate_unfittable`. A plate's page is its figure and its view's reading: a figure gives
  up width where it keeps its wiring and its view has a summary, or files to list, and the plate sets the summary and
  where each component lives beside it, justified or flush left by its column; a reading too tall for the body is
  refused with `edition_reading_too_long`. `archpub check` reports each plate's share of the body, its reading and the
  gates it misses. A planned view carries only its own summary; the model's is the title page's. A plate records the balance gates it misses rather than being refused,
  and the reviewer weighs them at acceptance.
- Figure text is measured in the house faces, Source Sans 3 and its semibold, with Noto Sans CJK SC for Han, and
  figures are drawn in the house palette, read with the class from one token file, `src/house.json`. opentype.js has a
  supply of its own, and Noto Sans has left the font supply.
- Development uses npm 12.2.2, and the mise lock names a checksum for every archive it installs, so mise 2026.11.2
  installs the toolchain in its safe and locked modes. The npm lock moves `@napi-rs/wasm-runtime` to 1.2.7, and a
  lock of npm 12.2.0 that no configuration read is gone.

### Removed

- The posters: `page-<n>.svg` and its PNGs, `overview.svg`, the page archetypes, grouping, heads, legends, notes,
  drafts, `poster_unbalanced` and the other `poster_*` refusals. `--media posters` and `--media overview` are gone.
- resvg, its Rust and `wasm-bindgen` build, the sax supply, the raster rebuild journey and the `raster_*` refusals;
  Typst renders every image. Pixi's Linux compiler and xz, which only the Rust build needed, and their CI steps are
  gone too.

## [0.9.0] - 2026-11-06

### Added

- A release delivers the `archpub` command as one archive for each platform the CI verifies, Linux, macOS and
  Windows on ARM64, with its own Node.js 26.13.0 and Typst 0.15.1, the package and their licenses; it needs only Git.
  The release's `architecture-publisher-<version>.mise.toml` names each archive with its SHA-256, so mise installs it
  as `http:archpub`. `tools/release/archive.mjs` assembles the archives deterministically and writes the declaration,
  and each CI platform builds a work with its own archive, byte-identical to the checkout's build.

### Fixed

- A browser that takes longer than two minutes to close no longer fails its test. Closing is cleanup: the test notes
  the delay and passes, and Playwright ends the browser when the test process exits, so a hung browser still cannot
  hold its runner. A loaded Windows runner failed the 0.8.0 proposal this way after every check of its pages had
  passed.

## [0.8.0] - 2026-11-05

### Added

- `archpub check --against <revision>` reports a re-pin worklist: per component, the owned files modified, moved with
  the component their new path falls to, or deleted, and the files its claims take in; per relation, the cited files
  that changed; the claims and relation files a build at the revision would refuse; the files that newly fall under no
  claim; and, for a model with a guide, each cited range as the same, shifted with its lines at the revision, moved,
  touched or gone. The JSON result holds it in `coverage.currency.worklist`.
- `archpub migrate <model> --out <file>` writes a version 1 model as version 2: each component claims the files its
  sources named, in their order, and each relation cites its sources' files. A file that several components cited
  stays with the first, and the command names it.
- The guide: a model may name an Archify explainer draft as `guide`, and the page is that guide. The build stages the
  draft and the local files it names and refuses a link, another path, a missing file or a draft for another
  repository. With `--repo` it has Archify verify every repository source the guide cites at the model's revision,
  through a temporary clone of the checkout, and pin its code excerpts. Archify's writing checks are strict at
  `showcase` and warnings at `standard`. The manifest records the draft's and each file's digest, the writing level
  and whether the sources were verified. `archpub scaffold guide` writes the generated page as a starting guide; a
  model without a guide keeps its generated page.
- The overview: a model may name a Typst composition, which the build typesets with the house class into
  `overview.svg` and PNG at the `--png` widths. The house class sets one 16:9 page in Source Serif 4 and Source Sans 3
  with Noto Sans CJK SC for Han characters, four type sizes and the house palette; its masthead and imprint name the
  model, its revision and the revision's date. A page is refused when text leaves its area or lies over other text,
  when a character no face draws, a component the model lacks, a package, a plugin or a size, face or colour of the
  composition's own appears, or when Typst warns. Building an overview needs Typst 0.15.1; the other media do not.
- Source Serif 4 4.005 and Source Sans 3 3.052, unmodified with their licences, as the house supply.
- A model may declare `coverage`: the repository paths it describes and those it leaves out, each with a reason. A
  path may be a glob, with `*` within one path segment, `**` across segments and `?` and `[…]` one character, so
  `**/*_test.go` leaves out the tests beside the code; Git matches it at the model's revision, case-sensitively on
  every platform.
- `archpub check` lists the components and relations that no planned view draws and those that cite no source. With
  `--repo` it reports the model's coverage of the repository at its revision: files and bytes in scope, cited,
  uncovered and excluded, and the largest directories that hold no cited file. With `--against <revision>` it reports
  the commits since the model's revision and whether each cited file is unchanged, modified, moved or deleted. The
  reports are counts and never refuse a model.

### Changed

- **Breaking:** model version 2. A component claims the repository paths it owns in `files`, a directory ending in `/`
  or one file, each claimed once; a file in the coverage scope belongs to its most specific claim. A relation cites in
  `files` the files that evidence it. The `sources` catalog, its ids and authored digests are removed, and a version 1
  model is refused with the command that converts it. With `--repo`, ownership is resolved at the model's revision;
  a claim that owns no file in the scope or a relation file the revision lacks refuses the build with
  `files_unresolved`. The manifest, now version 5, records every cited file with its digest, its owner and the
  relations that cite it. The coverage report counts owned files, the generated page numbers its sources `source-1`
  onward and cites each component's first file, and `check` lists the components and relations without files.
- A page of more than four views lists no panels beside its conclusion, whose reasons Archify caps at four; its panels
  stay numbered in the plan's order.
- The development and CI supply moves to the latest stable releases: `globals` 17.14.0, re2js 2.9.1 and minimatch 11.0.4
  through their overrides, and 31 locked packages to the newest releases their ranges allow. The lodash-es override,
  which no longer changed the lock, is retired. The LikeC4 parser supply is rebuilt from the refreshed lock. The Linux
  CI image is rebuilt on the re-published Playwright 1.64.1 image. `npm audit` reports no advisory, and the published
  package declares no dependency.
- The raster renderer is rebuilt from the relocked source closure `0.49.0-f55157d60abd`: crc32fast 1.5.4 and
  unicode-script 0.5.9 within resvg 0.49.0 and `wasm-bindgen` 0.2.130. The closure is in the GitLab package registry and
  a GitHub release, the canonical renderer pair is held in Git custody, and its macOS, Linux and Windows ARM64 native
  rebuilds are admitted witnesses.
- The development and CI supply moves to `semver` 7.8.6 and `jdx/mise-action` 5.2.6, which ends a step that hung for up to
  ten minutes when a cache restore failed.
- The GitLab project moved to `dig/misc/tools/architecture/architecture-publisher`, beside the group's other tools.
  The raster renderer's source record names the closure's package registry there, the supply manifest derives the
  closure's location from that record, and the links to the early tags follow it.

### Fixed

- On Windows, an overview refusal names the composition's line instead of the temporary file Typst read.
- An overview composition that the model names but that is not there is refused with `overview_composition_missing`,
  naming the model's `overview` and the path looked at, instead of with Typst's error about a temporary file or a bare
  `ENOENT`.

### Removed

- **Breaking:** the four-view limit. A model declares any number of views, and an automatic overview plans one view for
  every group. The refusals `model_views_exceeded` and `plan_views_exceeded` and the LikeC4 import warning
  `likec4_view_limit` no longer occur.

## [0.7.0] - 2026-10-31

### Changed

- The raster renderer is rebuilt from resvg 0.49.0 with `wasm-bindgen` 0.2.130 on Rust 1.99.1, and the icon supply carries
  the complete Lucide 1.66.0 artwork. The source closure `0.49.0-3772b25b2c10` is in the GitLab package registry and a
  GitHub release, the canonical renderer pair is held in Git custody, and its macOS, Linux and Windows ARM64 native
  rebuilds are admitted witnesses. The five editions' posters and pages are byte-identical to 0.6.0; their manifests
  name the new publisher version and supply digests.
- The development and CI supply moves to the latest stable releases: Node 26.13.0, ESLint 10.14.0, Knip 6.44.1,
  OpenSpec 1.16.0, `@types/node` 26.6.6, Mise 2026.10.25 and `jdx/mise-action` 5.2.5. Overrides take glob 14.0.3,
  minimatch 11.0.3 and KaTeX 0.19.1 past their advisories, and the npm package, whose bundle carries advisories no
  override reaches, is no longer a development dependency, so publint lints the package directory instead of packing
  it; `npm audit` reports no advisory. The published package declares no dependency and is unchanged.
- The channel solver and the page composer are split by responsibility into modules under `layout/channel-solver/`
  and `poster/compose/`, each within the 500-line code ceiling that ETHOS 0.2.0-alpha.23 sets, and the repository's
  512-line ESLint budget, which restated that ceiling, is retired. Deliveries are byte-identical.

### Fixed

- The GitLab jobs run again. The Linux job extends its image's `PATH` in its script, because GitLab does not expand
  `$PATH` in a job variable and the job's shell then found no `rm`; the Windows job writes Mise shims as command
  files, because its runner refused Mise's copies of `mise-shim.exe`.
- The protected GitLab Windows job links the raster renderer again. Under its build directory a Rust standard library
  file in the workspace's tool cache took 260 characters, a path the MSVC linker cannot open, so the Windows jobs keep
  the Rust toolchain under the runner's builds directory.

## [0.6.0] - 2026-10-31

### Changed

- **Breaking:** Posters of an unchanged model are drawn differently. A relation label on its own run less than 48 px
  above or below another relation's turn reads as that wire's label, and is a route defect the channels avoid. A
  poster wire that passes a row through a gap where every offset runs as short takes the middle of the gap, and a page
  that would set its tier labels nearer than three gutters to the text of a rail beside them is not drawn. The AIGW
  overview, the self model's overview and grid layout, the browser-use overview and the context-mode sandbox posters
  change.

## [0.5.0] - 2026-10-31

### Changed

- **Breaking:** Posters of an unchanged model are drawn differently. Two relations' runs in line on one row, less
  than 400 px apart across a third relation's wire, read as one line unless both leave or both enter one card, and
  two wires closer than 40 px that each turn inside the other's length hook past each other; both are route defects
  the channels avoid. A card's one port stands 40 px off its centre where that centre lines up with a wire into the
  card across the channel that its own wire does not enter, and a figure whose channels turn no wire beside another
  card than its own wins a tie in route defects. The ETHOS overview, intent and hook posters, the context-mode
  retrieval poster and the self model's grid layout poster change; the grid layout prints its five mechanisms in one
  row on a sparse page.

### Fixed

- A browser test fails after two minutes instead of hanging while the browser starts, opens the standalone page or
  closes, and every test file exits when its tests end; one hosted Windows run had spent its time limit on a hung
  browser test.

## [0.4.0] - 2026-10-30

### Added

- A model may name its language: English, the default, Simplified or Traditional Chinese, Spanish or Korean. The
  words the publisher writes itself, its note headings, legend, derived details and summaries, and how it punctuates
  a list or a sentence, follow it, and the page and its diagrams speak it. `archpub import likec4 --locale` sets it.
- Lines break where the text's writing system allows: at spaces, and between Han and Kana characters, with closing
  marks kept at the end of a line and opening marks at the start of the next. A no-break space keeps the words beside
  it on one line, on the posters and the page.
- Noto Sans 2.015 follows Noto Sans CJK SC for the Latin, Greek and Cyrillic letters the CJK face lacks. Text in a
  right-to-left or shaped script is refused with `script_unsupported` rather than drawn unjoined.
- `archpub build` and `check` take `--media` to deliver the posters, the page or both, `--png` for the poster PNG
  widths, from 1 to 6000 px, and `--quality standard` to deliver the closest pages as drafts. `archpub --help` and
  `--version` print the usage and the version.
- Architecture Publisher is released under the MIT License.

### Changed

- **Breaking:** Architecture Publisher is now a general model-to-media publisher. One Architecture Model, a JSON file
  written by a person or an agent or imported from LikeC4, becomes posters of its views, one interactive page and a
  manifest through `archpub check`, `build`, `import likec4`, `accept` and `publish`. A model declares at most
  four views. The Source Bundle, Claim
  Model, Edition, Candidate, Provider, Qualification and publication-plan inputs and commands are removed; earlier
  releases keep them.
- **Breaking:** A grid-first layout replaces the ELK composition. Cards sit on shared row lines of one column
  lattice, each poster card as wide as its text and the cards of one column one width; placement is exact, relations
  run as buses, corridors, lanes and straight arrows through the channels between rows, and a layout with a diagonal,
  a shared segment, a wire through a card or a touching label is never drawn: a view that no layout draws is refused.
  A refusal names every view it refuses. Rows that a view does not declare minimize the rows their relations skip.
- **Breaking:** Posters are 16:9 pages of 2400 × 1350 px with no text below 14 px, delivered as `page-<n>.svg` and as
  PNG at 2400 px or the widths a build names. A page holds one to three views as plates under a masthead, beside a rail
  of text, or with its text set in the corners its figure leaves free. Cards are as large as their text, a sparse view
  is set at a larger type step of up to 1.8 times, tier labels stand in one column before the figure, or before the edge
  each tier starts at when no page with one column balances, a tier that wraps has its label level with its first row
  beside a bracket over its rows, and the edition is grouped into the fewest crossings and route defects, then the fewest
  pages that miss the balance gates for the largest empty area, blank bands, holes and centre of mass, each page
  preferring the composition with the fewest crossings and route defects. A page whose figures already stand at the
  largest type step, or at the largest step they fit at with only its largest blank area or a blank band over the gate,
  is delivered as sparse, since its model has too little to fill it; a build at standard quality delivers any other
  closest page as a draft; otherwise a view no passing page holds is refused with `poster_unbalanced` and its closest
  page's measures. The manifest records every page's admission and misses, and per-relation evidence moves to it.
- **Breaking:** The interactive medium is one vendored, unmodified Archify 3.2.0 explainer page that answers the model's
  question view by view: its conclusion beside a list of its panels, then one panel per view with its native
  architecture diagram, named by the view, which opens Archify's full viewer, and steps that light each component and
  cite its first source at the pinned revision. Each diagram is chosen on Archify's own routes from three widths and
  three row wrappings, with the grid's connection sides and with Archify's own side planning. It never takes routes a
  reader reads as one, side by side, lined up end to end or two cards' routes into one point, or a route along a card's
  or the boundary's edge, while another passes without; then it takes the fewest crossings, the fewest labels a reader
  takes for another route's, a card's or another label's, one of which comes nearer than 8 px or than one and a half
  times the label's own route, or set between two routes with its text not clearly nearer its own, then a preview
  beside its steps, routes doubled into one line, routes over two bends, crowded labels and crowded route ends. A view
  that stands above its steps is also tried in rows of two, narrow enough to stand beside them. The connections
  involved take other sides while that improves the diagram, and a label still misplaced, or on another route's line
  past its corner, is pinned on or beside its own route in up to three rounds, by an offset from where Archify anchors
  it, which keeps the route's ends spread.
  A card shows a detail whole or not at all, and the steps carry every detail. The diagram passes Archify's checks at
  the build's quality profile, showcase unless the build asks for standard, or the build is refused with a `page_*`
  code and Archify's findings.
  Sources Archify will not cite, such as files under a secrets directory, are withheld and recorded in the manifest.
- A failure that is not a refusal or usage error exits with status 3 and an `internal_error` JSON body. Git and
  Archify run with only the caller's path, home and temporary-directory variables, and `SystemRoot` on Windows.
- Deliveries are staged and byte-reproducible on one platform. The manifest keeps each poster page's measures, each diagram's route
  measures and the details, statuses and sources of every component and relation. `archpub accept` records a reviewer against the manifest digest, and
  `archpub publish` copies only an accepted delivery and never replaces a different published one.
- `VERSION` is the only maintained product version. Required package versions and internal pins are generated from
  it; qualification rejects stale projections without changing package or lock bytes.
- Refresh the locked development and CI supply: Node 26.12.1, npm 12.2.1, OpenSpec 1.15.0, Knip 6.43.0, Pixi 0.83.0
  and Mise 2026.10.19. The remaining development-tool advisories keep their explicit trusted-input,
  isolated-execution and disabled-install-script acceptance.
- Admit the observed macOS, Linux and Windows ARM64 Raster witnesses for Rust 1.99.1 and `wasm-bindgen` 0.2.129 after
  two relocated frozen builds and canonical behavior comparison. Packaged renderer bytes remain unchanged.

### Removed

- The ELK, Dagre, libavoid and SVG pan-and-zoom supplies, the custom interactive renderer, JetBrains Mono, the
  generated validators and the research-only composition tooling.

### Fixed

- Posters render on Windows: the raster renderer and the typefaces load through file URLs.
- LikeC4 errors name their file relative to the workspace on Windows too.
- The page chooser measures each candidate diagram once per process, and CI admits the browser by opening one
  standalone page instead of building the browser test's pages twice, which hosted Windows runs had spent their
  time limit on.
- A poster wire no longer turns just beside a card it does not connect when a channel can take another label row
  instead, so it does not read as that card's; such turns, and two wires within 40 px of each other for more than
  96 px, are counted as route defects.
- A poster channel takes the routing whose own wires make the fewest route defects, measured as the page measures
  them: two wires into one card from one side turn on two label rows instead of running side by side on adjacent
  tracks, and a wire that turns on a label row keeps 48 px from a card it does not connect. A view is printed on a
  sparse page when that wires fewer faults than every balanced page of it.
- The raster rebuild journey renders a poster the current publisher composes and extracts the frozen source where
  Windows tar can.
- Locked CI Rust installation reconciles the required `cargo`, `rustc` and host standard library components in
  retained tool caches.
- Native CI retains only each job's verified tool cache across checkout, confines Mise's package store to the job,
  enables Git long paths on Windows through job-scoped configuration and selects a registry-verified non-root
  Playwright image on Linux.
- Native CI admits locked rootless Linux compiler and xz prerequisites through Pixi and discovers the Windows Visual
  Studio tools before frozen Raster rebuilding.
- Raster source verification uses a platform-native, read-only Node entry; native Cargo and `wasm-bindgen` own
  compilation, and frozen renderer bytes and historical release artifacts remain unchanged.

## [0.3.0-alpha.15] - 2026-10-04

### Added

- Bounded independent interactive appearance with native style and light/dark choices, preserving selected source
  meaning, typography and authored geometry.
- Native exploration over checked logical relations and scene occurrences, with neutral Inspect identity retained where
  grouping or repetition limits queries.

### Fixed

- Query sharing remains selected when the reader opens Export. Copied native reading links address the standalone
  publication and its exact page.
- Back, Forward, reload and rapid page changes restore the native addressed selection without hidden iframe history
  entries or automatic playback.
- Every physical relationship carrier remains inspectable even when a shared logical route has already supplied its
  label.
- Static view classification follows its own selected assertions, not unrelated sibling selections. Pure claim text uses
  bounded content-dependent flow.
- Static line breaks preserve source whitespace; fragment bounds exclude notes that are independently composed and
  checked by the complete figure.
- Native relationship captions use readable text paint across offered styles without changing source geometry or the
  native reader's control ownership.
- Clipboard actions respect the document's effective permissions policy; opaque readers use native text-copy fallback
  without invoking a forbidden API.
- Inspect cards retain readable title and detail colors in idle, hover, selected and keyboard-focus states across every
  offered style and light/dark theme.

## [0.3.0-alpha.14] - 2026-10-03

### Changed

- Native qualification uses two concurrent test files through Node's existing runner. All test files, offline
  installation checks, child deadlines and four coverage floors remain; no runtime scheduler or persistent cache is
  added.
- The CoreText asynchronous font-binding counterexample rejects an originally mismatched digest before compilation.
  Actual native font, request and output snapshot checks remain in the existing measurement case.

## [0.3.0-alpha.13] - 2026-10-03

### Fixed

- Raster third-party source notices identify the selected source archive and Cargo.lock instead of stale predecessor
  bindings. Required license text and renderer runtime bytes are preserved; supply checks reject mismatched headers.

## [0.3.0-alpha.12] - 2026-10-03

### Fixed

- Static qualification respects explicitly unarrowed segments: short junction bridges retain their actual shaft, without
  an invented arrowhead or arrow terminal minimum. Arrowed and historical default-arrow checks, attachment, source-route
  direction and glyph clearance remain enforced.

## [0.3.0-alpha.11] - 2026-10-03

### Fixed

- Authored static and interactive labels can declare their scene-local node owner. Exact structural membership and
  measured containment are checked; unrelated nodes, internal primitive boundaries, text, routes and arrowheads remain
  obstacles. Ownerless scenes retain their existing behavior.

## [0.3.0-alpha.10] - 2026-10-02

### Fixed

- Native verification preserves setup timeout errors, signals and diagnostics instead of reporting a missing exit status
  without its cause. Disposable offline supply installation avoids unnecessary manifest and lock writes without changing
  sequential installation, runtime deadlines or coverage.

### Changed

- Canonical specifications carry the complete authored qualification and single-parent stage-deadline contracts. General
  SDD research resides with the ETHOS topic owners; publication keeps its own custody decisions.
- Closeout separates completed archive prerequisites from later native lifecycle effects, without declaring an
  unexecuted archive or retirement.

## [0.3.0-alpha.9] - 2026-10-02

### Added

- Explicit authored Claim and editorial statement text in both independent media. Opaque original statements need no
  fabricated document box; typed Claims retain exact structural owners. Required text cannot silently fall back to a
  shared subject label, and existing valid anchored v1 inputs retain their meanings and limits.
- Measured standalone statement text in the Archify adapter, with exact bundled font bytes, native desktop readability
  and geometry checks, page-local runtime receipts, and source/Edition-separated keyboard inspection. Wording remains
  unverified rather than pretending identity coverage proves a paraphrase.
- Finite circle, rectangle, line and polyline painting in authored media. Derived ink bounds remain separate from
  semantic ports; checked geometry-only adornments add no source coverage or inspection. Cancelling filled contours,
  false envelopes, mixed legacy painting and excessive path budgets are refused.
- Exact ordered relation and Edition-owned editorial routes over shared literal segments. Physical junctions remain
  geometry, each source reference retains independent inspection, and every route checks actual contacts, terminal
  direction, selected stroke and arrow paint without transitive source claims.
- Exact authored font resources across direct, declarative and executable inputs. Selected static TTF faces, weights and
  distribution references bind native shaped ink, exported fonts and independent SVG/PNG/HTML painting; absent glyphs,
  changed pins and unsupported text fail without ambient fallback.

### Fixed

- CoreText stages use one parent-owned execution deadline and native tree reclamation, without a competing Worker
  timeout. Diagnostic-read failures remain separate from the primary timeout; stage ceilings and fail-closed cleanup are
  unchanged.
- Authored static and interactive diagrams retain every graphic occurrence of one selected semantic member without
  cloning source entities or relations. Claim anchors remain bound at each site; inspection rejects conflicting facts
  and duplicate reference/graphic pairs.
- Static typed Claims retain both visible text and every exact structural owner; neither proof replaces the other. A
  missing relation or subject owner is refused without substituting another anchor.
- Aggregate connectors reject reversed or ambiguous source relations even when another member points forward. Internal
  context remains bound to its owning node rather than borrowing the connector's arrow direction.
- Browser test resources release dependants before HTTP servers through native async disposal. The repository uses its
  existing process-isolated Node test workers, without another scheduler or relaxed coverage floor.
- One native Markdownlint configuration covers maintained Markdown, rejects extra simple-list spacing, and preserves
  embedded-language, raw HTML, historical archive and supplier bytes.
- Native measurement reply admission has one private protocol owner with direct portable counterexamples.
  Invalid-response fixtures preserve a finite live Worker for reclamation; actual premature exit remains cleanup
  uncertainty. Coverage scope and all four 95-percent thresholds remain unchanged.

## [0.3.0-alpha.8] - 2026-10-02

### Changed

- Development and CI select Node.js 26.10.0 and npm 12.2.0 through native `devEngines` admission. The installed Core
  still supports Node.js 22 and later; known npm bundled-dependency advisories remain subject to the scoped CI
  exception.
- The repository coverage gate uses one native c8 configuration and emits a fresh JSON summary for all four 95-percent
  thresholds.
- The development workspace uses OpenSpec 1.14.0. A relocated task fixture verifies the official apply instruction's
  source path and one-based checkbox line. This development-tool upgrade leaves the released product unchanged.

### Fixed

- CoreText workers retain a finite live lifetime after their reply so parent group reclamation cannot race natural
  worker exit. Coverage is flushed before forced termination; stage ceilings and strict cleanup failures remain
  unchanged.
- Installed-use tests invoke the selected native npm CLI instead of a Windows command shim. Post-execution identity
  tests retain the existing Provider bound rather than an accidental two-second fixture limit; timeout tests remain
  bounded.
- Repository checkout preserves generated and supplier bytes independently of host CRLF settings. Native Windows CI
  clones rather than retaining a previous fetch checkout with transformed files; generation comparisons remain exact.
- ELK layout workers retain a bounded live root after both success and error replies and flush enabled coverage before
  native reclamation. Root loss still rejects cleanup; layout geometry, stage ceilings and static media are unchanged.
- File publication flushes owner, payload and metadata files through writable handles instead of reopening the owner
  file read-only. Effect results declare unsupported Windows directory flush and unqualified power-loss recovery;
  required flush errors still reject installation.
- Native-platform tests distinguish filesystem paths, import URLs, npm command shims and interruption exit observations.
  Historical Windows repacks verify complete source file sets and bytes without claiming POSIX TAR-header equality.
- Raster execution classifies a nonzero exit without reply bytes as process failure, preserving malformed-reply and
  explicit worker-error diagnostics.

### Added

- Native Windows ARM64 CI shares the complete repository gate. Linux, macOS and Windows review/protected projections
  select distinct Runner trust roles.

## [0.3.0-alpha.7] - 2026-10-01

### Fixed

- CoreText compilation and measurement use separately bounded owned process groups. The parent reclaims each group
  before the next stage or scratch removal, retains bounded primary diagnostics and cleanup uncertainty, and preserves
  exact tool selection and the existing 120-second/30-second limits.
- Native macOS CI uses one project-local GitLab resource group while retaining separate review and protected Runner
  identities. This removes job overlap, not every possible compiler stall; original failing jobs remain evidence.

## [0.3.0-alpha.6] - 2026-10-01

### Added

- Native macOS ARM64 CI runs the existing repository gate, including CoreText tests, with separate review and protected
  Runners selected by GitLab ref protection. CI jobs use a reproducible artifact permission mask for historical
  npm-package replay.
- A finite static responsibility form composes editor-attributed roles and handoffs with exact source relations, linked
  Claims, qualifiers, and limits through its own SVG/PNG Scene. Unsupported forms fail before Candidate output; traffic
  is not reinterpreted as authority or source endorsement.

### Changed

- Current Edition guidance starts with the selected-input Project and a concrete field-to-reader-choice map, separating
  retained historical v1 input from new authoring. Package guidance explains inputs, the build command, output records,
  and the limits of question coverage; export research is not advertised as implemented PDF or PowerPoint support.
- Neutral interactive graph pages carry measured, wrapped relation wording directly on their routes. Compact source
  Claims retain visible applicability; full records move to Inspect without duplicating primary graphic identities. The
  existing font measurer is reused and its selected supply is recorded.
- Replaced the unreleased neutral interactive Cytoscape path with pinned ELK geometry, exact SVG painting, and
  viewport-only pan/zoom. Parallel relations, cycles, self-loops, group containment, full arrow bounds, and cached-page
  restoration have explicit regressions. Eligible long causal graphs can use ELK wrapping; static geometry remains
  independent. The unreleased library export is now `renderers/interactive`, with no compatibility facade.
- Interactive responsibility pages now present roles, selected source nodes and relations, editorial handoffs, and
  linked Claims in one bounded visual map. A selected predicate keeps its spelling; an unlabeled source relation gains
  no invented predicate caption. Page-local SVG identifiers keep titles, descriptions, and arrow markers distinct across
  pages.
- Current product documentation separates Candidate construction from qualification, named acceptance, and local effect
  authorization; historical release references use absolute Forge tag URLs rather than invalid local filesystem-relative
  paths.
- Interactive responsibility pages now use a higher-contrast source-relation metadata tone. A source-preserving
  four-role trial exposed a WCAG AA failure in the former tone; the corrected neutral renderer changes interactive bytes
  only and does not transfer prior media approval.
- Successor builds no longer execute a Provider solely because its manifest is named by an input file. Executable
  materialization now requires the invoker's separate exact `--execute-providers` selection; direct and declarative
  builds need no such option. Historical released v1 input behavior is unchanged.
- The first-party self Edition now authors one Edition Project directly. Its static overview selects structural
  assertions, while the eight interactive views select the exact Claim facts. Preparation no longer emits an editable
  legacy Edition or a self-only publication plan; signed historical releases retain their original files and meanings.
- Corrected the current self-model's authoring schema and direct Build Request selection. The generated Source Bundle
  remains audit evidence, not a second selected build input; a formerly asserted Bundle-to-Build edge is removed.
- Kept dated ETHOS and AIGW handoffs as historical conformance fixtures, not live authorities for the self-Edition. Its
  successor adopter relations now describe targets requiring source-owner acceptance; removed the obsolete `0.2-pending`
  publication condition. The changed packages use a new `0.3.0-alpha.6` identity without altering the signed alpha.5
  release.
- Neutral interactive source controls now project the diagram's selected node or relation through `aria-pressed` and a
  per-page `role=status` live region without moving keyboard focus. This does not qualify a source Edition's static text
  alternative or prove a particular screen reader's behavior.
- Neutral interactive pages with typed source claims but no graph now retain editor-attributed assertions in Page
  evidence instead of hiding them. Source quantifiers and stronger editorial propositions remain visibly distinct; this
  does not validate either proposition's underlying truth.
- Authored static Scenes may select a description distinct from the visible subtitle. SVG exposes name and description
  separately; the self-Edition now authors a target-flow alternative. Missing adopter-specific descriptions remain an
  accessibility acceptance limit, not inferred Publisher content.
- An Edition view may declare reasoned source-qualified member pairs that must not appear in one visual group. The
  compiler rejects a conflicting group before layout instead of presenting a misleading aggregation.
- An authored static canvas now records visible free wording as unverified even when its source-to-graphic bindings
  pass; exact geometry is not a judgment about the wording's meaning.
- Static and interactive media now visibly attribute free title and summary text to the Edition editor and state that
  source endorsement is not evidenced by the diagram. The wording still requires semantic and human review.
- Neutral static SVG/PNG retains reader-question limits and source status but no longer prints compiler method-limit
  codes as figure copy. Each exact method limitation remains in the Candidate and interactive disclosure; neither medium
  gains acceptance from this presentation change.
- Claim Model entity and relation views may omit editorial visual groups. The selected Dagre supply renders their flat
  structure without inventing group membership; claim-only views retain their separate claim-card composition.
- A sole neutral raw entity/relation view now uses the same question-led figure composition as multiple views, rather
  than placing its question and source notes in a separate side rail. An upstream authored view retains its own selected
  layout. This changes affected static media bytes.
- Neutral structural nodes now share one measured, 32-unit-grid box size per view. Dagre prefers regular-row alignment
  and falls back to balanced placement only when a relation caption cannot clear the regular routes. Longer labels still
  require sufficient space rather than smaller text.

## [0.3.0-alpha.5] - 2026-09-29

### Changed

- Updated the pinned development image to Node.js 26.10.0 and the direct `@types/node` and Prettier dependencies to
  their latest stable releases. The Core package still supports Node.js 22 at runtime.
- Updated the selected offline Archify renderer from 2.16.0 to 3.0.1. The adapter binds Archify's required `meta.output`
  to a private candidate slot while preserving the caller's input digest and explicit destination. It disables Archify's
  update check during rendering and uses the release's self-contained, licensed font bytes instead of injecting a second
  font set. Interactive artifact bytes change and require new exact-byte acceptance.
- Replaced the interactive reader's dead-end source-code placeholder and page-wide fact dump with one reversible
  `Inspect` state. It indexes visible subjects, preserves every selected record, distinguishes source identity from
  source content, and returns keyboard focus to the invoking graphic or control.
- Reconciled current Provider v2 and source-adopter migration guidance with the signed `v0.3.0-alpha.4` release, without
  treating Publisher release as source acceptance or independent off-host recovery.
- Moved the recorded typography reader from the SVG renderer surface to the Scene authoring surface as
  `createRecordedMetricReader`. Existing signed releases retain their original API and bytes.
- Moved Build Request joining to private compiler input coordination and removed its low-level Provider export. The
  public `archpub edition build` operation remains the complete consumer path.
- Moved authored Scene pre-render geometry rules to the Scene owner and emitted SVG-path inspection to Qualification.
  The compiler coordinates both without defining either predicate.
- Separated bounded file input and strict protocol values from Source Bundle meaning. Independent editors receive two
  file-input operations; the Source subpath no longer exports generic file and validator primitives.
- Moved raster Source Bundle selection and CoreText result packaging to the rendering owner. Resvg and CoreText backends
  now expose byte-level operations without Source Bundle authority; the compiler no longer creates a temporary bundle to
  rasterize its already-selected SVG. The existing CLI command contracts remain, and representative raster and
  measurement outputs passed exact-byte comparison against the previous work-lane HEAD. The old direct backend function
  names are removed from this unreleased successor surface.

### Fixed

- Overrode Chevrotain's exact vulnerable `lodash-es` transitive pin with the patched 4.18.1 release and regenerated the
  selected LikeC4 parser supply and notices from the lockfile. The selected parser's executable code is unchanged; its
  provenance comment and supply identity are renewed.
- Standalone interactive composition rejects declared external page assets, including URL-bearing resource attributes
  and CSS imports or URLs, before emitting a Candidate; unsupported CSS image sets also fail. A restrictive browser
  Content Security Policy blocks undeclared network effects; browser observation still checks blocked assets, incomplete
  rendering, and executable behavior.

### Removed

- The redundant Archify-specific font injector; the verified shared font supply remains in use by the other media
  renderers.
- The unselected alternate interactive layout and its automatic camera behavior. The standalone reader keeps one
  complete graph, source lists, pan, zoom, and explicit Fit.

## [0.3.0-alpha.4] - 2026-09-28

### Added

- Added exact-subject, non-authorizing diagnostics for invalid selected Claim Model applicability and unanswered Edition
  view questions.
- Added one versioned Build Request and Edition Project path for direct, declarative-Provider, and executable-Provider
  input selection through the existing `archpub edition build` command. Selected bytes, source claimants, derivations,
  and unresolved dependencies remain distinguishable.
- Added a bounded LikeC4 importer for supported native constructs. Unsupported or opaque meaning is rejected or
  disclosed; generated parser identities do not become source or editorial authority.
- Added independently composed static SVG/selected-width PNG and standalone interactive HTML from one selected Edition,
  including source-owned, data-only visual refinement and a first-party installed self-Edition. One authored static
  canvas can cover all ordered static views; a selected relation supplies its exact endpoint members without duplicate
  selections.
- Added Candidate v2 binding for the exact input lock, selected semantic and medium-specific supplies, scenes, and
  artifacts. Candidate replay and the v2 Qualification Set bind submitted observations without authenticating a
  claimant, verifier, or accepter.
- Added an optional qualified local publication path with separately named acceptance and effect authorization, exact
  prestate checks, replacement, and recovery. It does not publish Git or Forge refs or establish off-host custody.

### Changed

- The first-party self-Edition now authors portable inputs for the generic compiler rather than owning a parallel build
  engine. Source products retain their own claims, Edition choices, acceptance, and release decisions.
- Neutral interactive geometry uses pinned Dagre layout and Cytoscape interaction, with selected-source and
  visible-carrier checks; static and interactive media do not share geometry or approval.
- Updated the official OpenSpec development validator to `1.13.2`; this tooling update does not change compiled runtime
  or historical release bytes.
- An installed build proves only its selected inputs and effects, not complete upstream read closure, source-domain
  truth, adopter acceptance, hosted release, or independent off-host recovery.

### Removed

- Removed the displaced self-only build engines and live Atlas composer from the successor path. Historical signed
  artifacts and valid v1 input meanings remain unchanged.

### Fixed

- Qualified Edition file plans, journals, and receipts retain `static` and `interactive` media keys; the raw
  file-integrity pair retains `native` and `atlas` without sharing media slots.
- Kept source-selected text-to-geometry clearance distinct from text-to-text spacing. Historical scene audits retain
  their overlap-only text-pair rule; successor authored canvases still enforce an explicit five-unit floor.
- CoreText request preflight can be exercised without macOS host tools; unsupported hosts still reject actual
  measurement.
- The first source-list jump now centers its selected graph element after zooming from a fitted overview.
- Standalone interactive HTML now declares an inline empty favicon so a local reader does not make an implicit
  `/favicon.ico` request.
- Authored static canvases now reject near-contact text as well as strict glyph overlap. The compiler applies a
  technical font, owner-inset, text-to-paint, and terminal-route floor; passing it does not imply visual acceptance.
- Current installed-package content is reported as separate build/replay execution evidence, not Candidate identity or
  original-builder provenance. Policy-backed qualification reports remain exactly derivable from their selected
  Candidate, Qualification Set, and Policy.
- Missing selected renderer inputs, Archify supply members, or output parents now fail with scoped diagnostics before
  any final HTML is created.
- A destination parent removed or replaced after publication planning now fails before writer-lock preparation, without
  recreating it or touching foreign bytes.

### Security

- Executable Provider process-tree supervision bounds ordinary descendants but is not an operating-system, filesystem,
  network, or credential sandbox.

## [0.3.0-alpha.3] - 2026-09-24

### Fixed

- Corrected the release-date mismatch caught by the signed-tag CI gate for `0.3.0-alpha.2` without changing that
  immutable tag or its source bytes.

## [0.3.0-alpha.2] - 2026-09-24

### Changed

- Signed candidate tag only. The tag pipeline rejected a mismatch between its September 24 tagger date and the
  Changelog's former September 23 date. No GitLab Release or package assets were published; this candidate is superseded
  by `0.3.0-alpha.3`.
- The self-Edition binds its product version to the explicitly selected core package source instead of a hard-coded
  release string.

### Fixed

- Executable Provider conformance now relocates the exact Publisher package required by allowed public-contract imports,
  while rejecting undeclared or ambient dependency resolution.
- Executable Provider execution now supervises the selected worker and ordinary descendants through reply validation and
  bounded cleanup. Failed cleanup prevents a passing receipt without claiming containment of deliberate escapes.

### Security

- Bounded worker cleanup preserves unrelated processes and treats an unobserved owned process tree as an unsuccessful
  materialization.

## [0.3.0-alpha.1] - 2026-09-22

### Fixed

- Source reconstruction now treats each compressed npm archive digest as an exact asset observation while comparing
  portable package identity through the uncompressed tar-content digest.
- Hosted Linux verification no longer assumes that different gzip implementations reproduce macOS archive bytes.

## [0.3.0-alpha.0] - 2026-09-22

### Added

- Added the versioned Edition Provider contract with declarative and executable delivery modes that materialize the same
  Source Bundle, Claim Model, Edition, and optional evolution values.
- Added provider-neutral conformance journeys for exact identity, relocation, determinism, dependency direction,
  resource bounds, and rejection of downstream authority claims.
- Added source-owned migration contracts for ETHOS and AIGW. These are migration inputs only; neither source repository
  migration is claimed by this release.

### Changed

- Signed candidate tag only. No GitLab Release or package assets were published; hosted cross-platform verification
  failed and this candidate is superseded by `0.3.0-alpha.1`.
- The self-Edition now crosses the declarative Provider boundary and exercises the same public materialization path
  expected of other source products.
- Workspace, core package, and self-Edition versions advance together to `0.3.0-alpha.0` under Semantic Versioning
  2.0.0.
- Direct Edition builds remain supported. A Provider is an optional, source-owned materialization boundary rather than a
  second command plane.
- This pre-release does not promise compatibility with `0.2.0-alpha.0`; callers must select the exact package and
  Provider contract identities they consume.

### Fixed

- Executable Provider selection now binds every regular package file, rejects undeclared external dependencies, and
  verifies package content immediately before and after execution.
- Direct-build documentation no longer implies that a Provider is mandatory.

### Security

- Executable Providers run in a bounded child process with closed input, explicit output limits, a hard timeout,
  isolated scratch state, and fail-closed identity checks. This boundary contains failures but is not an adversarial
  operating-system sandbox.

## [0.2.0-alpha.0] - 2026-09-22

### Added

- Added Claim Model v2, the first-class Edition contract, semantic evolution, independent static and interactive scenes,
  conjunctive qualification, and recoverable publication.
- Added the `architecture-publisher` package and `archpub` CLI with offline source, build, rendering, qualification,
  publication, and recovery journeys.
- Added self-host, ETHOS, and AIGW conformance evidence across the public product contracts.

### Changed

- Renamed the product, package, command, and repository from the earlier Architecture Publishing identity to
  Architecture Publisher.
- Split the generic core from source-owned Editions and made the Claim Model the sole semantic runtime authority.
- Package archive identity and portable uncompressed content identity are now recorded separately.

### Fixed

- Removed adopter-specific identity from generic renderer supply and tightened source-path, module-boundary, exact-head,
  and clean-clone release checks.
- Corrected self-Edition source inputs, typography, and conformance evidence.

## [0.1.0-alpha.7] - 2026-09-20

### Added

- Composed independent static and interactive artifacts into one semantic publication contract with separate medium
  qualification.

## [0.1.0-alpha.6] - 2026-09-19

### Added

- Consolidated product contracts and added source-bound structural evolution.

### Changed

- Compacted browser evidence without discarding observations.

### Fixed

- Completed raster worker input before synchronous execution.

## [0.1.0-alpha.5] - 2026-09-19

### Added

- Bound source changes to explicit visible carriers.

### Fixed

- Enforced a deadline for signal-resistant raster workers.

## [0.1.0-alpha.4] - 2026-09-19

### Added

- Compiled source-bound changes and view obligations.

## [0.1.0-alpha.3] - 2026-09-19

### Fixed

- Aligned the retirement note while preserving continuous refresh alternatives.

## [0.1.0-alpha.2] - 2026-09-18

### Fixed

- Aligned semantic reading groups and refreshed stable renderer supply.

## [0.1.0-alpha.1] - 2026-09-18

### Added

- Published source-bound candidates with recoverable Edition replacement.

## [0.1.0-alpha.0] - 2026-09-18

### Added

- Established portable, content-bound source intake and the initial source-preserving architecture publication pipeline.
- Added offline interactive and static rendering, explicit installed-file packaging, paired-file installation, recovery,
  and acceptance evidence.

### Fixed

- Closed filename, SVG reference, raster worker, font, renderer notice, and protected-branch integrity boundaries found
  during initial qualification.

[in-toto Statement v1]: https://github.com/in-toto/attestation/blob/main/spec/v1/statement.md
[0.32.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.32.0
[0.31.1]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.31.1
[0.31.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.31.0
[0.30.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.30.0
[0.29.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.29.0
[0.28.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.28.0
[0.27.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.27.0
[0.26.1]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.26.1
[0.26.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.26.0
[0.25.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.25.0
[0.24.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.24.0
[0.23.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.23.0
[0.22.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.22.0
[0.21.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.21.0
[0.20.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.20.0
[0.19.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.19.0
[0.18.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.18.0
[0.17.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.17.0
[0.16.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.16.0
[0.15.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.15.0
[0.14.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.14.0
[0.13.1]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.13.1
[0.13.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.13.0
[0.12.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.12.0
[0.11.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.11.0
[0.10.2]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.10.2
[0.10.1]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.10.1
[0.10.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.10.0
[0.9.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.9.0
[0.8.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.8.0
[0.7.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.7.0
[0.6.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.6.0
[0.5.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.5.0
[0.4.0]: https://github.com/HengYangDS/architecture-publisher/releases/tag/v0.4.0
