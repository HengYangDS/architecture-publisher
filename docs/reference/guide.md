---
subject: architecture-publisher:guide
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Guide reference

A guide is an Archify
[explainer draft](https://github.com/tt-a1i/archify/blob/v3.2.0/archify/references/explainer-authoring.md), a Markdown file ending
in `.archify.md` that lies within the model's directory. A guide is
written for its work: a conclusion and its reasons, then one panel per question
in the form that fits it, such as an architecture diagram, a sequence, steps
that walk a diagram, a table, a chart, a callout, a checklist or an excerpt of
the repository's code at the model's revision. Keep the guide and the files it
names in a directory of their own:

```text
model.json
guide/
  guide.archify.md
  parts.architecture.json
```

```md
# How does an order reach the store? {#shop}

The gateway checks the session and hands the order to the service.[](source:gateway)

@meta locale=en
@source gateway title="The gateway" path="src/gateway.js" lines=10:30

## Which parts take part? {#parts}

@diagram architecture id=parts-map source=parts.architecture.json title="The request path"
```

A draft names local files only in `@diagram source=`, `@chart data=` and
`@image path=`, each a regular file in the draft's own directory. A draft's
`@meta`, when it names `repo_url` or `repo_revision`, names the model's
repository URL and revision. A diagram file states what its diagram shows and leaves where it goes to the
publisher: the publisher lays out each architecture, entity-relationship,
class, workflow, dataflow and sequence file. A file that states a position, a size, a cell, a
column, a layout, a width or gap, the course of a line, a workflow's phases or
groups, or a repository is refused (`page_diagram_publisher_field`), every
field of every file named; so are a dataflow's rows and a sequence's message heights
and the segments and activations that span them. With `--repo`, every diagram
file names the model's repository URL and revision, and the Forge and link
mode the draft's `repo_provider` and `repo_link_mode` name. `archpub scaffold guide` writes the page the
publisher generates as a starting guide, and the
[operations reference](operations.md#the-guide) describes how a guide is checked
and delivered.

## The composed page

The publisher composes a guide under the model's spine before Archify reads it. The page is titled with the
model's question and its description is the model's summary, beside the author's reasons; the model's scope,
limits and editors stand before the author's own `@answer` scope. The author's `@meta` fields and `@source`
lines are kept, and a last `@meta` names the model's locale and, over a repository, its URL and revision with
the Forge and link mode the author names. Then come the overview panels drawn from the model's statement and
the index of the views and of the parts, each part with its kind and plate numbers. The author's `#` heading
becomes the panel `{#guide}`, holding the head's introduction, and the author's panels follow as written. An
address the spine takes (`page-<id>`, `overview`, `index`, `view-<id>`, `part-<id>` and the rest) is suffixed
where the author's draft already names one; the author's own ids stay as written. The author's draft is
validated as written at the build's quality and strict writing level; the composed page is delivered with
writing off, and the delivered bytes are read back against the model (`page_model_mismatch`).
