---
subject: architecture-publisher:development
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Development and verification

Use the repository-pinned Node/npm line and lockfile:

```sh
mise run bootstrap
mise run check
```

`npm run check` is the repository's fail-closed quality entry. It composes
generated-input checks, Prettier and Taplo, zero-warning ESLint, checked
JavaScript types, module boundaries, dead-code analysis, Markdown and strict
OpenSpec validation, the test suite with at least 95 percent coverage in every
dimension, and packed-package validation. Vendored Archify, font, house face,
measuring, icon and LikeC4 supply stay outside first-party rewrite and coverage; their pinned
bytes are verified by the supply checks and behavior tests.

## Toolchain and supply

Development and CI use the exact Node.js and independently selected npm versions
owned by `.config/mise/config.toml` and its lockfile, not Node's bundled npm,
and the official Typst that typesets the plates, the release the
package's `engines.typst` names.
Native `devEngines` admission rejects another development Node or npm before
installation or scripts. Every CI job uses the same locked selection in its own
ignored tool cache. The installed package itself needs only Node.js, at the
version the operations reference's [table of what it needs](operations.md#what-it-needs)
gives.

The package's runtime dependencies, which the operations reference
[lists](operations.md#installation) from `package.json`, are of two kinds: the
libraries the command line is built on, and those that wrap and measure a
report's text, which one of the first already depends on, at the versions the
lock already held. `package.json` lists them under both `dependencies` and
`bundleDependencies`, which a test holds to the same names, so `npm pack` puts
them, with the packages they depend on, into the package; the lock marks each as
`inBundle` with its integrity. `tests/module-boundaries.test.mjs` admits the
first kind in modules under `src/cli/`, the second in `src/cli/report.mjs`
alone, and both in no other unit, `tests/installed-cli.test.mjs` holds the
packed package to the lock's bundled entries, each with its licence, and the
release archive copies each bundled licence into its directory of licences.

`npm run check:package` invokes npm's selected absolute CLI entrypoint to pack
with lifecycle scripts disabled, then checks the resulting archive through
publint's tarball API. Its temporary archive is removed on success or failure.
Run it through npm so Node's bundled npm cannot replace the selected version.

`npm pack` copies the install tree without reading the lock, so a pack made
before `mise run bootstrap` carries the dependencies and the LikeC4 parser of
an earlier lock. `tools/checks/locked-pack.mjs` refuses such an archive by
comparing it with the checkout and the lock: every packed file is the
checkout's, byte for byte, and an archive without `package/package.json` is
refused; every package directory the archive carries under `node_modules/`,
nested and scoped ones included, is a lock entry marked `inBundle` at the
version the archive states, and every file of each bundled package equals the
installed one; and `node_modules/.package-lock.json` holds every non-optional
entry the lock installs, at the lock's integrity, with an `optional` entry the
only one allowed to be absent. The check reads the working directory as the
checkout, so run it through `npm run check:package` or from the package root.
`npm run check:package` runs it on the archive it packs, and
`tools/release/archive.mjs assemble` refuses a `--package` that fails it before
it reads a platform.

The supply checks bind each bundled supply to its recorded identity:
`node tools/supply/likec4.mjs --check` and `node tools/supply/icons.mjs --check`.
Archify's complete release archive is retained under `tools/supply/archives/`,
and the fonts, the house faces, the opentype.js measuring library and the icons
carry their licenses and digests in their `supply.json`.

The LikeC4 supply's notices give a licence for each package the parser takes
from and for each work a package carries inside its own files. What the bundled
files leave out is declared once, in `tools/supply/licenses/declared.json`: a
licence a manifest does not name, a text a package does not ship, a work
embedded in another package's files, declared under that package's name and
version and the file, or the directory ending in `/`, it lies in. Each kept text
is bound to its digest and printed under a line that says where it was read;
where no text is published, the text is a statement that says so. The writer
refuses an entry the bundle does not use, so that a carrier's move has its works
read again, a text that no entry names, and a bundle that imports anything
outside Node's builtins. The supply's manifest lists the builtins it imports.

The LikeC4 parser supply is rebuilt from the npm lockfile. npm `overrides`
hold glob, KaTeX, minimatch and Markdownlint's `re2js` past their advisories;
an override stays only while `npm audit` reports an advisory without it.

On 2026-10-25 the lock audit reported six affected development-package entries,
one high, one moderate and four low, from four distinct advisories in npm's
bundled `ip-address` and `undici` and in Markdownlint's KaTeX. The owner
accepted those findings for trusted development input, isolated execution and
disabled installation scripts. The 0.4 retirement has since removed packages
from the lock; rerun `npm audit` before a release and reassess any change.

## Bootstrap

Development bootstrap is `mise run bootstrap`. It installs the locked npm
inputs with lifecycle scripts disabled, then runs `npm run generate`, which
builds the LikeC4 parser, `supplies/likec4/parser.mjs`, offline from locked
inputs and verifies the supply's committed manifest and notices against it. An
exact ignore rule keeps the parser out of the repository, and the package's
native `files` selection still includes it. Generation writes no committed file
and is explicit: there is no `pretest` or `posttest` hook. After an update of
the LikeC4 packages, `node tools/supply/likec4.mjs --write` writes the whole
supply; the reference tables have their own
[writer](configuration.md#written-reference-tables).

## Formatting and lint

Prettier is the sole Markdown spacing owner. `npm run format` fixes maintained
files; `npm run check:format` verifies the same inputs without changing them.
Markdownlint owns structural lint, not a second spacing grammar. Captured
research figures, vendor supply and archived specifications keep their recorded
bytes. Native tool policy lives under `.config/checks/<tool>/`; each npm script
passes its exact carrier. See [configuration ownership](configuration.md).

## Tests and coverage

The coverage gate selects every `.mjs` module under `src/`
and requires 95 percent of statements, lines, branches and functions. The suite
covers the model, source binding, the measured facts, reading plan, layout, plates, the print
plates, the page's
diagrams and its delivery through the vendored Archify, deliveries with their data and reader file, acceptance,
publication, the
LikeC4 importer, the command line with its reports and its progress, the packed
and installed package, module boundaries, the version projection and the CI
projection. The unit `facts` (`src/facts`) measures every fact a plate draws that its
author did not state; `tests/module-boundaries.test.mjs` lets it import no other unit, lets
no unit that draws import it or `sources`, and refuses a measure of its catalogue defined or
called anywhere else. The unit `house` (`src/house.mjs`) is the one module that reads the house
tokens of `src/house.json`, as one read-only object, and imports no other unit;
`tests/one-source.test.mjs` refuses a module that reads the file again or restates a face's name or
a page's measure that it states. The tokens hold the measures the house class sets its pages by:
the page's width, height and margin; the body's top, and how far above the page's bottom edge the
body ends and the key, the rule over the foot and the foot stand; the pitch and the leading of text,
the baselines of a page's head, a view summary's size and pitch, a key mark's gap and middle, and the
weight, in points, of each mark the pages stroke: a rule, a hair rule, a ring, the cover's rule, a
fact's rule on the colophon's slip, and the overview's course, tracks, lines and smaller marks; the
figure's strokes, in its pixels, of a card, a tier's ring and bracket, a kind's icon and a matrix's
cell rules and diagonal; the seal's cinnabar and its strokes, as shares of its size; and the dash of
a planned and a retired row's sample in the key. The unit derives a page's frame from the page and
the plates: the body's box, where a plate's figure stands, and the baselines of the key and the
foot and the rule over the foot, so that a page of another size needs only its size stated;
`tests/house-frame.test.mjs` moves them, and the overview check's area, with another page's size.
The class reads the tokens once and derives the same lines there, which the same test holds to the
unit's, line by line; the drawing and the colophon page take them from it, and
`tests/one-source-tokens.test.mjs` refuses a value written again: a measure as a number, in the
Typst always and in the JavaScript when no other measure has that number, the cinnabar's
hexadecimal, and a dash's name in the Typst; it refuses too a key of the tokens that no file of
`src/` reads. `tests/one-weight.test.mjs` refuses a stroke width that holds a number of its own in
any file of `src/`, and a Typst mark left to Typst's own width, so that each mark's weight is read
from the tokens. The unit `names`
(`src/names.mjs`) imports no other unit and is the one
module that names a delivery's files, forms a page's and a plate's names, a number in two digits and a
revision cut to seven characters, and states the Typst version; `tests/one-source.test.mjs` refuses a
module that writes one of them again. It reads the table `src/shared.json`, which the overview stages
beside the house class: the files staged for the class and their directory, the delivered model's name,
under which the class attaches the model to the plates, the labels the class sets for the publisher to
query, and what a plate's key begins with. The class reads the table by its own name, and the test
refuses a name of it written again in the JavaScript or the Typst. The unit `pinned`
(`src/pinned`) writes the data and the reader file of a
delivery, builds the evidence table and a plate's face, and holds the three invariants of
projection; it imports `house` for the body's box, `locale`, `names` and `refusal` alone and is handed
everything else as values. Two flat
units stand beside the build: `manifest` (`src/manifest.mjs`) assembles the manifest and the summaries a
check reports, and `projection` (`src/projection.mjs`) gathers the pinned plates from what the build
prepared, has `sources` read at the pin the files only the guide cites and refuses a model id that takes a
delivery's file name. `projection` is the one unit that imports `pinned`. They are flat modules, and no
`src/build/` directory, because `.gitignore` holds an unanchored `build/`, which Git and the format
check would then pass over. `tests/evolution-queue.test.mjs`
holds every active Change to the queue of the product contract, and the design
of a queue item's Change to a page of `docs/research/`;
`tests/model-states-no-position.test.mjs` refuses a model schema that says
where anything stands; and
`tests/role-neutral-wording.test.mjs` refuses wording that presumes who holds a
role.

One test needs an explicit selection and otherwise skips; a skip is not
evidence. `tests/map-browser.test.mjs` opens delivered pages in Chromium at
1440 × 900 and measures the component labels of every preview and every full
viewer. It uses `ARCHPUB_BROWSER_EXECUTABLE` when set, or Playwright's own
headless browser; CI requires it.

The suite's files are processes of their own and build the same fixtures. Unless
the caller names a directory of Archify's answers, the environment fixture
names `archpub-test-answers` in the system's temporary directory
(`tests/fixtures/archify-answers.mjs`, through `ARCHPUB_ARCHIFY_ANSWERS`) and
keeps it between runs, so a candidate diagram is measured once on a machine
until its answer is a week old. An answer is kept by everything it answers (the
supply's digest, Node.js, the platform, the kind, the quality and the
document), so a changed candidate is asked again. Three tests count work and no seconds:
`tests/channel-conflicts.test.mjs` the reads of the channel solver's check,
`tests/page-single-run.test.mjs` the runs of Archify a build and a check start
for a page, and `tests/archify-answers.test.mjs` the runs a question starts
with an answer kept and with none.

`.gitattributes` gives `ethos-role=test` only to the suite's `tests/*.test.mjs`
entries, which `npm test` runs; fixtures and the command journey are tooling.
ETHOS requires every test-role file to run in its proof and every module to be
exercised. The importer runs its LikeC4 worker under Node's Permission Model,
whose children write no coverage, so the worker's own test runs it as a plain
child.

## Continuous integration

`.config/ci/pipeline.cue` owns one shared execution graph for Linux and macOS on
ARM64, which GitHub also runs for Linux on x86-64, and `node
tools/ci/projection.mjs --write` generates the GitLab and GitHub configuration
from it. On a release tag, once the protected jobs pass, GitHub
publishes the package to npm through its OIDC trust when the repository variable
`NPM_PUBLISH` is `enabled`. Its owner first publishes the package and names
`.github/workflows/verify.yml` as its trusted publisher on npm. GitLab and GitHub are equal optional
peers; `npm run check:ci` verifies the projections without contacting either.

GitLab runs no pipeline for a tag or a push of `dev`. Its holder publishes `dev`
only at a commit that a proposal branch's pipeline has run with the same commands:
ETHOS lands by fast-forward, and where several lanes land one after another, the
last one's proposal holds them all. A release commit is verified again when `main`
moves. Before a
release its holder starts one pipeline of `dev` through GitLab's API, which runs
the protected jobs, and releases only when it passes. GitHub, which does not run
on this host's guests, runs no workflow for a push of `dev` either, and runs on
every other push and on every tag.
Archify's answers to the suite's candidate diagrams stand in the tool cache,
kept between a guest's jobs and restored on GitHub from its cache.
Each job installs Chromium through Playwright, admits it by opening the browser
test's standalone page alone, runs the archive command journey and runs
`npm run check`, whose suite measures the delivered pages in the browser once.

Linux Docker jobs set `FF_USE_INIT_WITH_DOCKER_EXECUTOR=true` so an init process
reaps orphaned children, use a registry-verified Playwright image with a non-root
default user and keep Chromium's sandbox. Every platform keeps Chromium in the
job's tool cache, which a job's clean spares, so a move of `playwright-core`
costs one download a runner; the Linux image supplies Chromium's system
libraries. The npm test environment sets
`umask 022` within its own POSIX process. Repository text checks out as LF
through `.gitattributes`; third-party supply keeps its bytes. CI keeps `MISE_DATA_DIR` and `MISE_CACHE_DIR` inside the job-owned tool cache.
Actual hosted job results, not configuration, qualify each platform.
