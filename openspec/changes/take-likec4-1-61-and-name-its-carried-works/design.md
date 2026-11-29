## Context

See [proposal.md](proposal.md). On 2026-11-29 the repository's last supply move left two pins at an older release:
`@likec4/language-services` at 1.60.0, which the supply guard refused to move, and `jdx/mise-action` at v5.3.0,
whose v5.4.0 (2026-11-28 17:53 UTC) was then under a day old. A committee of three on the LikeC4 move answered,
each alone, that 1.61.1 is taken once its notices account for what its bundle ships. A census then read every
bundled input of the 1.60.0 and 1.61.1 parsers for licence headers, the paths a bundler leaves, version strings,
embedded fonts and WebAssembly, and fetched each found work's licence text from its upstream at its version.

## Goals / Non-Goals

**Goals:**

- Both pins at their latest stable release that is at least a day old.
- Notices that name every licensed work the parser ships that its published bytes let anyone establish, each with
  the text its upstream publishes and the place that text was read.

**Non-Goals:**

- Works the bytes cannot settle: they are named below as open, not printed as shipped.
- Changing what LikeC4 bundles: no override, stub or patch of its code.

## Decisions

1. `@likec4/language-services` moves to 1.61.1, its lock resolved at the last supply move's floor, 2026-11-28 10:00
   UTC.
   - Rests on: archpub's import of LikeC4's shop example gives the same model and warnings, byte for byte, with 1.60.0
     and with 1.61.1, and the importer's tests pass with the new supply (2026-11-29). 1.61 changes the language: a
     `diff` block, `descriptionFile`, `[[…]]` links, deployment groups and `md:` icons are new, and colours such as
     `#000000` are no longer refused. The parser grows from 5,267,085 to 8,195,984 bytes and the package tarball from
     32,249,987 to 32,725,996 bytes; the shop's import, median of five, from 210 to 231 ms, its peak memory from 168.5
     to 181.5 MiB.
   - Chosen because: holding it refuses models that LikeC4 itself accepts, and the guard's refusal was its one
     ground: 1.61.1 imports less than 1.60.0, nothing outside Node's builtins.
   - Applies to: `package.json`, `package-lock.json`, `supplies/likec4/`.
2. The guard admits a bundle that imports Node's builtins alone, and the supply's manifest lists them.
   - Rests on: 1.60.0's one other import, Yarn's `pnpapi`, is gone; nothing reads `blockedExternalPackages`
     (`src/supply.mjs` checks the manifest's files).
   - Chosen because: the banner's `require` admits builtins alone, so any other import would fail at run time; a list
     of the builtins shows a move that adds one, such as `net`, in its review.
   - Applies to: `tools/supply/likec4.mjs`, `supplies/likec4/supply.json`.
3. What the bundled files leave out is declared once, in `tools/supply/licenses/declared.json`, and bound to digests.
   - Rests on: the census found 72 works the notices did not name on firm evidence (a path a bundler left, a version
     string, a header, a chunk named after a package, or at least two of its declared names); 70 are printed, the
     other two named under Risks: chiefly the packages
     LikeC4's build inlines into `@likec4/core` and `@likec4/log`; Graphviz 16.1.0 (EPL-2.0), Expat 2.8.2,
     Emscripten 6.0.10's runtime and fzstd inside `@hpcc-js/wasm-graphviz`'s WebAssembly; the packages jiti 2.7.0
     built into `dist/jiti.cjs`; Google's Apache-2.0 decoder files in brotli 1.3.3; metrics of IBM Plex Sans 3.201
     (OFL-1.1) in `@likec4/layouts`; graphology 0.26.0 carried in both `@likec4/core` and `@likec4/layouts`. 62 of
     them, some at earlier versions, are in the 1.60.0 parser archpub ships today. Four packages publish no licence
     text (remeda 2.62.4, brotli 1.3.3, dfa 1.2.0, fontkit 2.0.4); khroma 2.1.0 publishes its text but no licence
     field. Of Emscripten's system libraries, `libc++abi` is shown by its source paths in the WebAssembly, `libc++` by its
     `std::__2` type names, and the C library by its error strings in a binary whose paths show Emscripten, whose one
     C library is musl-based.
   - Chosen because: the facts live in one table rather than in version-bound branches of the code, which held two;
     a move edits data, and an entry the bundle no longer uses is refused. Each kept text names where it was read,
     printed above it in the notices; where nothing is published, the text is a statement that says so, with no
     copyright line nobody wrote. A work carried in several packages has one notice naming each carrier, and the
     manifest records each embedded work under its carrier, whose integrity covers its bytes. Each carried work is
     declared under its carrier's name and version and the file, or the directory ending in `/`, it lies in, so a
     move of the carrier leaves it unused and refused until it is read again; a text no entry names is refused. Brotli
     is two records, the package with its manifest's MIT and the decoder within it under Apache-2.0, which say which
     files carry which licence, where one expression on the package would not; the committee's amendment of
     2026-11-29 says so. A test covers each refusal.
   - Applies to: `tools/supply/notices.mjs`, `tools/supply/licenses/`, `supplies/likec4/THIRD-PARTY-NOTICES.txt`,
     `tests/supply-notices.test.mjs`.
4. `jdx/mise-action` moves to v5.4.0 (3277a0f2).
   - Rests on: v5.4.0 is the action's latest release and a day old from 2026-11-29 17:53 UTC.
   - Chosen because: the release age holds for every pin; the lane starts after it.
   - Applies to: `.config/ci/pipeline.cue`, and the workflows projected from it.

## Risks / Trade-offs

- [Works the bytes cannot settle] → 68 candidates in `@likec4/core` and 8 in `@likec4/log`, found by names alone,
  and micromark-util-encode 2.0.1, which the census counts firm on names and literals too generic to rely on, are
  not printed: the published files carry no source
  maps. A snippet of base64-arraybuffer in fontkit has no version to read a text at. IBM Plex's upstream text carries
  a Reserved Font Name line that the font package LikeC4 took leaves out; the notices print the upstream text.
  pretext says one file ports Gecko's line breaking, fontkit borrows from HarfBuzz and carries Unicode data, and
  zod, nano-spawn, p-queue, `@chevrotain/utils` and langium credit snippets from elsewhere; their own licences, which
  the notices print, do not name those sources. Expat's and Emscripten's versions rest on hpcc-systems' build pins;
  which Emscripten system libraries beyond those named are linked is not established, and musl's MIT is its licence
  as a whole, its printed COPYRIGHT naming portions under other permissive terms that may or may not be linked.
  Each would be settled by its upstream (LikeC4, hpcc-systems, foliojs, chenglou/pretext); asking them is a message on
  the owner's behalf, proposed to the owner and not sent.
- [Notices grow] → from 136,238 to 332,887 bytes, inside the package's tarball measured above.
- [The lock resolves differently in the lane] → the floor fixes it; the work step compares every moved file with the
  reviewed copy's byte for byte and stops on any difference.
