## Context

The LikeC4 lane's first Change, `take-likec4-1-61-and-name-its-carried-works`, keeps 78 files beside
`declared.json` in `tools/supply/licenses/`: licence texts as their upstream published them, and statements this
repository writes where a package publishes none, each bound to its digest. Its proof passed and its archive was
published as the lane's proposal; then both Forges' jobs refused IBM Plex Sans's text with
`likec4_supply_license_drift` (2026-11-30). Of the 78, that text is the one with CRLF line endings, and
`* text=auto eol=lf` made Git store it as LF.

## Goals / Non-Goals

**Goals:**

- A checkout holds the bytes whose digests `tools/supply/licenses/declared.json` names, for every received licence
  text, including one that arrives later with CRLF.

**Non-Goals:**

- Changing a text, a declared digest, the notices or the supply's manifest.
- A Changelog entry: the first Change's entries describe what the release changes, and this one changes only how Git
  stores a file of it.

## Decisions

1. The received licence texts keep their published bytes: `.gitattributes` marks `tools/supply/licenses/**` `-text`.
   - Rests on: the attributes already keep the rest of the received supply byte for byte (`supplies/**`,
     `renderers/*/supply/**`, `tools/supply/archives/**`), and `docs/reference/development.md` says that third-party
     supply keeps its bytes; the licence of the house face Source Sans 3, under `renderers/*/supply/**`, is stored
     with CRLF. On a clone of the lane's head with the new line (2026-11-30), every one of the 79 files there is
     staged with the bytes its working copy holds, and IBM Plex's text with its declared digest; without it, IBM
     Plex's text is not.
   - Chosen because: converting the text to LF and declaring the new digest would keep a text other than the one its
     declared source published; the attribute holds for any text that arrives later with CRLF.
   - Applies to: `.gitattributes`, `tools/supply/licenses/`, whose statements and `declared.json`, which this
     repository writes, are LF in Git and in the working copy and stay so.
2. The fix is a second Change on the first Change's lane.
   - Rests on: ETHOS refuses a write after the first Change's archive (`openspec_material_path_uncovered`) and names a
     new Change; it leaves the compensation of a published archive to a person (`openspec_archive_published`).
   - Chosen because: the first Change stays as it was reviewed, proven and archived, and the two land together.
   - Applies to: the lane `20261129-take-likec4-1-61-and-name-its-carried-works` and its proposal ref.

## Risks / Trade-offs

- [A formatter or gate refuses CRLF in a tracked text] → Source Sans 3's licence is stored with CRLF on dev, whose
  proofs pass; the lane's check and proof read the change before it lands.
- [A text that should be normalised lands under the directory] → the directory holds received texts only, each bound
  to its declared digest, which refuses other bytes.
