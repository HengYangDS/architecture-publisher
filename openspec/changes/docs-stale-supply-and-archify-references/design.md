## Context

The audit compares what the reference and research pages say with the checkout. Four statements drifted:

- `docs/reference/configuration.md` says "Sax and OpenType are direct, exact development locks"; `sax` is no
  longer in `package.json`, the lockfile or the profile, and `.config/checks/knip/knip.toml` lists
  `opentype.js`, `@likec4/language-services` and `bundle-require` under `ignoreDependencies`.
- `docs/reference/guide.md` links `https://github.com/tt-a1i/archify/blob/v3.2.0/archify/references/explainer-authoring.md`;
  the bundled Archify is 3.3.5 (`renderers/archify/supply/supply.json`, source commit `9045d283`, which is tag
  `v3.3.5` upstream) and the 3.3.5 archive holds `archify/references/explainer-authoring.md`.
- `docs/research/page-weight.md` describes Archify v3.2.0 as "the version the publisher bundles" and
  `docs/research/page-figures.md` writes "Archify 3.3.0 as the publisher bundles it"; both were the bundled
  version at the time of measurement and neither is now.

## Goals / Non-Goals

Goals: each statement names what the checkout holds now. Non-goals: rewriting the research pages' measurements or
changing any code, test or supply.

## Decisions

- Name OpenType alone as the direct development lock and list Knip's `ignoreDependencies` entries as the file
  states them.
- Point the guide's link at the tag that matches the bundled supply.
- Change "bundles" to "bundled then" in the two research pages, keeping their measurements as written.

## Risks / Trade-offs

An external link to a tag can only be checked against the supply's recorded source commit and archive; the
projection check and `npm run check:docs` decide the pages themselves.
