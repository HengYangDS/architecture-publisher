# Model corpus

The tests use these copies of real models to check that layout, plates and
the page hold for systems other than the ones the examples describe. Each file
is a frozen copy: it is not kept in step with its origin, and a test that
needs a newer copy replaces the file in its own change. Each was converted to model version 2 with `archpub migrate`, which kept a file that several components cited with the first of them, and to version 3 the same way, after its editors were declared beside its attribution. Big Bank's attribution, a note of where the example came from, moved into its limits.

| File                          | Origin                                                                                                                                                       | Added                                  | Why it is here                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | -------------------------------------------------------------------------------- |
| `aigw-client-readiness.json`  | The readiness view of the AIGW Client work's English edition at architecture-publications `de583191`, with its components and relations and without sources. | `set-the-reading-above-a-blank-figure` | It leaves blank beside its summary and sets a figure four steps larger above it. |
| `aigw.json`                   | The AIGW client projection model of `aigw-cli`, pinned at `68876f06`.                                                                                        | `919360a`                              | A real control plane with numbered tiers and a one-to-many relation.             |
| `architecture-publisher.json` | This repository's own model from `editions/self/` at `009e84c`, pinned at `3bf75fd`.                                                                         | `align-layout-with-positioning`        | The publisher described by itself: long relations and three views.               |
| `browser-use.json`            | A model of `browser-use/browser-use` read from its source, pinned at `2cc71890`.                                                                             | `3acddd3`                              | A repository unrelated to this one, authored outside it.                         |
| `context-mode.json`           | A model of `mksglu/context-mode` read from its source, pinned at `84357027`.                                                                                 | `3acddd3`                              | A second unrelated repository, with dense label rows.                            |
| `ethos-proof-plane.json`      | The overview and proof views of the ETHOS work at architecture-publications `19f8dac`, with their components and relations and without sources.              | `publish-a-print-edition`              | Its proof plane prints only alone and sparse; narrower faces must not refuse it. |

The authoritative ETHOS, AIGW and Architecture Publisher models are works in
the architecture-publications repository; the copies here only feed the tests.
