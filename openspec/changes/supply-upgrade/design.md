## Context

C-48 moves every governed repository's pinned third-party supply to its latest stable release,
respecting the 24-hour release age (R-1). All five target releases are older than 24 hours
(`@fission-ai/openspec` 2.5.0 on 2026-12-29, `@clack/prompts` 1.9.1 and `knip` 6.59.0 on
2026-12-27, `@likec4/language-services` 1.62.0 on 2026-12-16, `opentype.js` 2.0.2 on 2026-12-12).

Two supplies are generated or vendored from these packages, and the source-integrity gate holds
their member bytes to the locked archive: the LikeC4 closure built from `@likec4/language-services`,
and `renderers/opentype/supply`, whose `opentype.mjs` and `package.json` come from the opentype.js
archive `package-lock.json` names.

## Goals / Non-Goals

Goals: raise the five pinned devDependency versions, install them, and rebuild both supplies from
the locked archives so the gate proves them again. Non-goals: changing tool pins, the ETHOS pin or
source code.

## Decisions

- Move each pin to the latest stable release and install through npm so the lock follows the
  manifest.
- Rebuild the LikeC4 closure from the installed packages with its own tool rather than editing the
  generated files.
- Take the opentype supply files byte for byte from the 2.0.2 archive listed in the lock, and record
  the registry integrity and the package's source commit in `supply.json`. `LICENSE` is unchanged
  between 2.0.0 and 2.0.2; `tiny-inflate` is still 1.0.3 in the bundle, so its kept license header
  stands.
- Declare `tests/fixtures/npm-environment.mjs` under knip's `ignoreUnresolved`: the suite passes it
  to `node --import=`, and knip 6.59 reports that string as an unresolved import.

## Risks / Trade-offs

`@fission-ai/openspec` 2.5.0 and `@likec4/language-services` 1.62.0 are minor releases; `knip`
6.59 is a stricter report; the repository's own checks decide whether they pass.
