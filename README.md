# Architecture Publisher

Architecture Publisher turns an explicit model of a repository's architecture
into a the plates and an interactive page, and checks that every file its
parts claim and its connections cite exists at one pinned commit.

![Plate 01 of Architecture Publisher's own plates: the parts one build passes through, from the author's model to a published delivery](docs/architecture/architecture-publisher-plate-01.png)

_Plate 01 of the publisher's own plates, built by 0.16.0 from
[its model](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/architecture-publisher/README.md)._

You write the model: the components, the connections between them and the
files that show each one, or you import a LikeC4 workspace. `archpub` reads
those files at the commit the model pins, lays each view out as a plate with
no overlaps, and delivers a PDF of one plate per view, a picture of each page, each figure alone,
a standalone page that walks through the system, the model with its data and a
reader file for a reader that works from text, and a manifest that binds
every byte to its inputs. A named reviewer accepts the delivery before it is published.

## Install

```sh
mise use -g github:HengYangDS/architecture-publisher
```

[mise](https://mise.jdx.dev) installs the release archive for your machine,
which holds `archpub` with its own Node.js and Typst, so it needs only Git.

<!-- platforms: written from .config/mise/mise.lock by tools/docs/references.mjs; do not edit -->

Each release has an archive for Linux on ARM64 and x86-64 and for macOS on ARM64.

<!-- end of platforms -->

The [how-to guides](docs/guide/how-to.md#install-the-command) install it with Homebrew,
as an npm package or from the archive alone, and say how to take a release on
the day it is published.

## Quick start

```sh
archpub check model.json --repo ../my-repository
archpub build model.json --repo ../my-repository --out delivery
archpub accept delivery --reviewer "Your Name"
archpub publish delivery --to <publication-root>
```

`check` validates the model, reads every file it claims and cites at the pinned
commit and lays out every plate, without writing anything. `build` writes the
delivery. Each command reports what passed, what needs attention and the
command to run next, or one JSON object with `--json`; `archpub --help` lists
the commands by the role that runs them. Only an accepted delivery is published, under
`<publication-root>/<model id>/<version>/`. The [tutorial](docs/guide/tutorial.md)
builds a first work from an empty directory.

## What it guarantees

- **The model, not the code, states the architecture, and the code backs it.**
  Each component claims the paths it owns and each connection cites the files
  that show it. A claim that owns no file or a cited file that is gone is
  refused, and `check --repo <checkout> --against <commit>` lists what moving
  the pin would change.
- **A plate never draws an overlap.** Cards sit in rows and every wire is
  horizontal or vertical; a wire through a card, a shared segment or a touching label
  rejects the layout, and a view no layout can draw is refused, never shrunk.
- **The same inputs give the same bytes.** The manifest records the digest of
  the model, every bundled supply and every file written, and the data the digest of every file read;
  with `--repo`, which dates the plates by the pinned commit, the same model
  and version reproduce every byte on one platform.
- **A named reviewer accepts.** `accept` refuses a delivery that changed since it was
  built, and records who accepted it.

## Published works

Six works are published from models kept outside the systems they describe, in
[architecture-publications](https://github.com/HengYangDS/architecture-publications),
each in English and Chinese:

- [ETHOS](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/ethos/README.md):
  how ETHOS turns official intent and fresh facts into proven repository
  change.
- [Architecture Publisher](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/architecture-publisher/README.md):
  how a model becomes a the plates and a page.
- [AIGW Client Projection](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/aigw-client/README.md),
  [Data Department Work Guidelines](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/ddwg/README.md),
  [Film Kit](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/filmkit/README.md)
  and the
  [OpenAI Responses Proxy](https://github.com/HengYangDS/architecture-publications/blob/dev/publications/openai-responses-proxy/README.md).

## With an agent

```sh
archpub skill
```

prints the agent Skill that ships with the installed version. It walks an agent
through agreeing on the reader's question, claiming files, planning views,
checking, writing the guide and building, and leaves acceptance to the reviewer.

## Documentation

- [Tutorial](docs/guide/tutorial.md): publish a first work, step by step.
- [How-to guides](docs/guide/how-to.md): install, import, write a guide, state an
  overview, re-pin and hand a work to a reviewer.
- [Model reference](docs/reference/model.md): every field of an Architecture
  Model.
- [Operations reference](docs/reference/operations.md): commands, layout, the
  delivery and every refusal.
- [Compositions reference](docs/reference/compositions.md): how a plate
  is composed on the page's one grid, or as the matrix, the radial figure or the
  spine its author names.
- [Data and reader file reference](docs/reference/data.md): the model, the data
  and the reader file every delivery holds.
- [Command line reference](docs/reference/command-line.md): help, exit
  statuses, JSON results, reports and progress.
- [Glossary](docs/reference/glossary.md): the words the publisher uses.
- [Product contract](docs/reference/product-contract.md): inputs, outputs, quality floor
  and boundaries.
- Examples: the [Big Bank model](examples/big-bank/README.md) and the
  [LikeC4 shop workspace](examples/likec4-shop/README.md).

## Contributing

Bug reports, ideas and pull requests are welcome; [CONTRIBUTING](CONTRIBUTING.md)
explains how to report a problem, propose a change and check it locally. The
[changelog](CHANGELOG.md) records each release.

## License

Architecture Publisher is released under the [MIT License](LICENSE). The
bundled fonts, icons, measuring library, Archify and LikeC4 parser keep their
own licenses, which ship beside them.
