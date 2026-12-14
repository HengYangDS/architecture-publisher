## Context

Rests on: `docs/research/one-source.md`, which holds the repository's rule that each fact has one statement.

A model today states three kinds of look among what it claims about a system: `palette` (a built-in key or the
model's own colours), `style` (one of the house's page styles, today only `register`) and, in each kind, `icon` (a
Lucide name). The publications hold six works, each in two languages, so twelve models; in every work the two models
state the same palette and the same icon for every kind (read 2026-12-14 at the publications' `e1a0621e`). The drawing
style that the session 样式设计 is preparing adds a design letter to each kind (`letter`) and two page styles,
`drawing` and `monograph`; its patch touches the same modules this Change does and lands after it, as the owner
decided on 2026-12-15.

A model already names a file beside it: `guide`, a relative path within the model's directory, read at the build's
boundary and recorded in the delivery's data by path and SHA-256, while the delivery itself does not hold the file.

## Goals / Non-Goals

**Goals:**

- A work's look is stated once, in one file, which the models of all its languages name.
- A model states what the system is and nothing of how it is drawn, except what decides the drawing's meaning.
- A build of a migrated model draws exactly what the version 4 model drew.

**Non-Goals:**

- New page styles, palettes or letters: the drawing style's patch and the house own them.
- Moving a kind's `label` (it is language text) or `category` (see the decisions).
- Step 5a's other format changes in `docs/roadmap.md` (questions, text statements, line ranges, the rename of
  `editors`): none is in the queue now, and this Change does not wait for them.
- Deleting `archpub migrate`, which step 5a proposed: the command is how authors outside the publications move a
  version 4 model.

## Decisions

**The style file.** A JSON object with four optional fields, each a single lowercase word as the model's fields are:

```json
{
  "$schema": "…",
  "house": "register",
  "palette": "persimmon",
  "kinds": { "service": { "icon": "workflow" } }
}
```

`house` names one of the house's page styles and defaults to the first; `palette` takes exactly what the model's
`palette` took in version 4; `kinds` maps a kind's id to its `icon` and, after the drawing style lands, its `letter`.
A kind's `letter` is the drawing style's addition, so what letters a page style accepts and how it refuses one are
that Change's rules; this Change carries each kind's letter through the style file beside its icon and restates
neither. `house` and not `style`, because the model's `style` now names the file, and one word should not mean a file
in one place and a page style in the other; "house style" is the publishing term for a publisher's set look, and the
publisher already calls its tables the house. The file carries no format and version of its own: it is read only
through a model, whose version governs both.

**How a model names it.** The model's `style` becomes a relative path to a `.json` file in the model's directory or
the directory above it, so that the language directories of one work can share one file beside them. Any other value
is refused at `/style`. A model without `style` is drawn as a version 4 model without `palette`, `style` and `icon`
was: the house's first style, the default palette, each category's icon.

**Where a problem in the style file is reported.** At the model's `/style` followed by the pointer inside the file:
an unknown palette at `/style/palette`, an unknown icon at `/style/kinds/service/icon`, a letter the page style
refuses at `/style/kinds/service/letter`, and the message names the file. One problem collection holds both files' problems, so a check reports all of them at once, as it does today.

**A kind the style file names must be one the model declares.** A misspelt kind in a shared file would otherwise draw
nothing and say nothing. Both languages of a work declare the same kinds, since they describe one system; a style file
that names a kind one of them lacks is refused for that model (`style_kind_unknown` at `/style/kinds/<id>`).

**`category` stays in the model.** The specification says components whose kind's category is `person` or
`external` are outside the described system, and the plates draw them outside its boundary (`src/kinds.mjs` sets
`outside` from the category, and the layout in `src/layout/` places those parts apart from the system's own). That is
a claim about the system. The category also picks a default icon and Archify's type, which are looks; the style file can override the
icon, not the category. Roadmap step 5a moved `kinds.category` with the styles; this Change departs from it, a
decision taken by the holder on 2026-12-14 under the owner's delegation, for the owner's confirmation at the item's
close.

**The boundary reads it.** `loadModel` reads the model's bytes; when the parsed model names a style file, the same
boundary reads that file, bounded in size as the model is, and hands both to validation, which stays a pure function
of the two parsed values. A style file that cannot be read or parsed is refused with its own code before validation.

**The delivery records it.** The data gains `style` beside `guide`: the path as the model names it and the file's
SHA-256. The delivery does not hold the file, as it does not hold the guide: the data is a record, not an input to
build from.

**Migration.** `archpub migrate` reads a version 4 model and writes version 5: the model without `palette`, `style`
and the kinds' `icon`, and, when the model stated any of them, `style.json` beside the written model holding them,
with the model's `style` naming it. It refuses to overwrite an existing `style.json` and writes nothing then. Each
earlier version's branch in `src/importers/model.mjs` already writes the current version in one step; each now ends
in the same split of the look, so a version 3 model's palette lands in the style file as a version 4 model's does. The
publications merge their two languages' identical files into one beside them with a one-off script in their own lane;
the publisher ships no command for a layout only they use.

## Risks / Trade-offs

- A version 4 model stops validating on the release that carries this Change → every author must migrate once. The
  refusal names `archpub migrate`, as earlier versions' refusals do, and the publications migrate in the lane that
  follows the release.
- Two languages sharing one file must declare the same kinds → a language that adds a kind alone is refused until
  the other declares it or the file drops it. This is the point of sharing; the refusal names the kind and the file.
- The style file's path may climb one directory → a model can read one file outside its own directory. Bounded to the
  parent and to `.json`, it reads no more than the author's own work holds.
- The drawing style's patch lands after this Change, not before → the owner took this order on 2026-12-15, when the
  patch had no session to land it. Its base is 16 commits behind `dev` `23cf3a52`, 6 files conflict and 13 no longer
  exist there, and `openspec/changes/add-the-drawing-style/` exists only inside the lane's `untracked.tar`. Waiting
  would idle this Change for a rewrite nobody had started; whoever rewrites the patch rebases it onto this Change's
  `dev` and rewrites the `src/model/style.mjs` it shares.

## Migration Plan

1. This Change lands on `dev`; the owner took that order on 2026-12-15.
2. The release that carries it states the format change in its changelog.
3. The drawing style's patch is rewritten from the `dev` this Change leaves, sharing `src/model/style.mjs` with it.
4. The publications' lane migrates the twelve models, merges each work's two style files into one, admits
   `style.json` in their input checks, and builds every work to show the plates unchanged.

Rollback: revert this Change's commits; models already migrated would need the reverse move, which no command
offers, so the publications migrate only after the release.

## Review

An independent reviewer read the Change against its own artifacts and the code on 2026-12-15 and answered each
finding below. It found nothing that changed the design; the answers are code changes and the three decisions here.

1. HEAD failed `data-schema` and `pinned-data`: the data wrote `style` only for a model that names one. Answered in
   `tests/fixtures/pinned.mjs`, which gives every model a style file; the schema already states that a member a build
   held no value for is absent, so a model without one writes no `style` and the data holds to the schema both ways.
2. The delta and task 2.1 promised a kind's `letter` and the schema refused it. The schema now states it, and a test
   reads it through; the page styles that accept a letter, and what a letter must be, stay the drawing style's rule.
3. `archpub migrate --out style.json` could leave a style file with no model beside it. The command now refuses that
   name before writing, and a test shows nothing is written.
4. The success path of the command's style-file write had no test. It does now: the report's `Style` line and
   "Oldest dye step" note, the written `style.json` and the model's `style`.
5. A style file holding `null` was accepted. Only `undefined`, the model that names none, returns the defaults now; a
   test reads `null` as `model_object_required /style`.
6. The requirement's "suggests the nearest built-in palette" is now the rule the reader uses for a misspelt field: a
   name within a third of a palette's id asks whether that one was meant, and a name further off lists the palettes
   the house holds. The scenarios say both.
7. The messages that did not name the style file now do: `Problems.in(file)` is the same collection from that file's
   reader, and a palette or an unknown field in the style file says `in style.json`.
8. The agent Skill, the model reference, the configuration's writer and the operations reference state the style file;
   the refusal sample is a version 5 model, so its misspelt `label` is what the sample shows.
9. `./style.json` stays refused: the schema's pattern admits one `../` step and no `.` segment, as the guide's path
   does, and a test asserts it. The length bound is now read from the schema like every other this loader tests.
10. The configuration reference says the style file's schema states the palettes and the page styles, and the model
    reference no longer claims `archpub migrate` drops `plates`, which no model of a supported version states.
11. A shared style file names only the kinds the model declares: a model that omits `kinds` takes the default kinds
    and is refused for any look the file names. This is deliberate: a default kind is a look the file cannot change,
    and the message lists the kinds the model declares.

## Open Questions

- None that blocks the design. The owner confirms at the item's close that `category` stays in the model and that
  `archpub migrate` stays.
