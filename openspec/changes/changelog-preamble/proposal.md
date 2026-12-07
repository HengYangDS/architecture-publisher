## Why

On 2 December 2026 the owner decided that every governed changelog's preamble names Keep a
Changelog and Semantic Versioning by name with unversioned links, in one sentence ETHOS declares
once, and that no entry records a switch of format version. ETHOS 0.2.0-beta.14 holds that sentence
in its paradigm and reports a `changelog-preamble` gap; this repository's preamble states the two
conventions in its own words, so the paradigm report names the gap on every head.

## What Changes

- The Changelog's preamble keeps "All notable changes to this project are documented in this file.", and its sentence about the two conventions becomes the
  one ETHOS declares: `The format follows [Keep a Changelog](https://keepachangelog.com/), and
versions follow [Semantic Versioning](https://semver.org/).` It keeps the following sentence
  about versions below `1.0.0`.
- The reference-style link definitions `[Keep a Changelog]` and `[Semantic Versioning]` point at
  the unversioned sites, so a reference elsewhere in the file names no format version either.
- No released entry is rewritten. The rule judges the preamble alone, and this file's history stays
  as written.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The changelog's structure and its entries stay as they are; only the preamble's wording
changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

`CHANGELOG.md` alone. No source, build, test, gate or CI file changes. The Change lands on `dev`.
`tasks.md` is the sole progress ledger.

Out of scope: the format version the repository follows (the paradigm owns it), the released
entries, and every other governed repository's preamble.

Queue: `maintenance`.
