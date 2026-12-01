## Context

See [proposal.md](proposal.md). The queue item `compositions` asks that a plate's blank space and balance be improved
by the product's own mechanism. The Change before this one, `draw-every-figure-without-stretched-cards`, draws every
figure without a stretched card and fills a plate's box by the rows the figure draws; the blank a figure cannot fill
is the subject here. On 2026-11-30 an elements committee found that a plate carries too little of what its view
states, and three probes on the published works set each part's notes beside the figure, under it, and in a lead form
(`docs/research/part-notes.md`). The owner chose on 2026-11-30 the numbered column of notes, with the drawing sheet's
title block and locator of the probe's sample in its foot; the holder set the order of places and the scope.

## Goals / Non-Goals

**Goals:**

- Every part a plate in tiers draws that states details or claims paths has its note on the plate, numbered as its
  card is, where a place holds it with no cost to the figure's type step or wiring.
- Every plate's foot is a title block with a locator a reader can read.
- Planning keeps a bounded cost over the Change before it.

**Non-Goals:**

- Notes on a plate drawn as a matrix, a radial figure or a spine.
- Notes beside each card inside the figure (the committee's third assembly), or a walk along the relations.
- Any element set only to fill a blank.

## Decisions

1. Each part's notes stand on its plate, bound to their part by a number on its card.
   - Rests on: the committee's measure: a part's details are 1.5 to 22 times the view's summary; the probe set them
     beside 18 of 67 figures in tiers with no smaller type and no worse wiring.
   - Considered: notes beside their cards inside the figure, which changes the cards' boxes and may cost type; a walk
     along the relations; the summary moved into the blank, the form refused on 2026-11-07.
   - Chosen because: the owner decided on 2026-11-30 that new elements carry this view's content bound to their
     object, no pure fill, and chose the numbered column.
   - Applies to: `notesOf`, `setBeside`, `setBelow` and `cardNumbers` in `src/poster/compose/notes.mjs`, called once
     a plate in tiers is planned (`composePlates`, `plates.mjs`).
2. A number is a disc of one size on its card's corner, in reading order.
   - Rests on: the convention of numbered call-outs in reference architectures: uniform discs, never stretched, in a
     linear order; numbers and notes one to one, as a ledger's exact set.
   - Considered: the number in the card's existing line, withdrawn on 2026-11-30; labels on leaders without a key,
     which leaders crossing the wiring would not allow.
   - Chosen because: the owner agreed on 2026-11-30 to discs on the cards' corners as the sample set them. Each disc
     takes the top left corner, or the next corner clockwise that touches no line, label, frame or other disc; the
     disc on a card and the one before its note are drawn by one function of the house class, 8 points in radius. The
     discs are set by the house class over the figure, not drawn into its SVG, so the figures alone carry no number
     without its note. Where no corner is clear, the disc stands on the top left corner and the record names the card
     as `touching`; that does not fail the place, since none of the 82 published plates has such a card (the holder's
     decision of 2026-12-01 on the review).
   - Applies to: `cardNumbers`, `DISC`; `_disc` in `src/overview/house.typ`.
3. The notes' places are tried in a declared order, the first that fits taken.
   - Rests on: the probes: beside the figure 18 plates, the band under it 6 more, the lead form 2 more; a declared
     degrade ladder that records what it dropped (diagram-design's output specification).
   - Considered: weighing every place and taking the best figure, as the first probe did; it lays out every place's
     figure for each plate.
   - Chosen because: the holder set the order on 2026-11-30: one column beside, the narrowest of three to five modules;
     two columns where one is full; a band under the figure; then each again with less in each note; else the plate as
     it is. A place is tried only where its notes fit, and its figure is laid out only then, at the plate's type step
     or a larger one, so a try costs one figure at most and the step is never smaller; a figure that comes back at a
     smaller step is refused all the same. Its wiring is compared with the plate without notes by `wiresNoWorse`, the
     one definition the plate's width uses. Notes fit only where every line stands within its column: a word, or a
     stretch of a path between two slashes, wider than the column fails the place as `length`, since the house
     refuses such a line and text is never shrunk. A content that would set the same notes as the one before it is
     not tried again: without paths, the notes of parts that claim none; with first details, those of parts that state
     one each. The record keeps each try and its reason (`length`, `type`, `wiring`, `unmatched`, `order`). On the 82 published plates 29 take notes, 24 beside the figure and 5 under it, none at a smaller step
     or with worse wiring (`docs/research/part-notes.md`).
   - Applies to: `PLACES`, `SHOWN` and `notesOf` in `notes.mjs`.
4. Two columns beside the figure take three modules each.
   - Rests on: two columns of two modules hold less than one of five; four modules each leave the figure a third of the
     body.
   - Considered: any pair of equal columns; a balanced split of the notes between the two.
   - Chosen because: a second column only helps where it holds more than the widest single column, and the figure
     keeps half the body. The notes fill the first column and flow into the second, which stands only for what the
     first does not hold, as Figma's vertical wrap; so two columns are tried only where one column of three modules
     does not hold the notes. No published plate takes them; the place stays in the order at no cost where it is not
     tried.
   - Applies to: `PLACES`, `setBeside`.
5. Less in each note: the paths first, then all but the first detail.
   - Rests on: the probe's lead form brought 2 of 23 plates notes; a degrade ladder drops what matters least first,
     only at whole units.
   - Considered: the first detail at once, as the probe did, which drops details a narrower note could still hold.
   - Chosen because: the brief that the holder wrote on 2026-11-30 drops the paths first; a part's details say what
     it answers for, its paths where it lives, which the index lists. A detail is never cut inside.
   - Applies to: `SHOWN`, `notedParts`; a part that only claims paths has no note without them.
   - Where the plate without notes sets every detail on its cards, the first detail alone is not tried: notes say no
     less than the cards they replace. Proposed on 2026-12-01 by the implementing agent, after ETHOS's English
     `intent` took notes of first details in place of cards that set every detail, and accepted by the holder the same
     day; reversible by dropping the condition in `notesOf`.
6. The column beside ends at the body's foot; the band keeps a gutter above the key.
   - Rests on: the band's last line 25 points above the key line read tight in the probe; the column beside ends
     where the figure ends.
   - Considered: one bound for both, a gutter above the key, which cost the AIGW `authority` plate its paths.
   - Chosen because: a band runs the width of the key and is read against it; a column stands beside the figure and
     is read with it. The band's columns stand on one first baseline and are split where the tallest is shortest.
   - Applies to: `SPACE.beside`, `SPACE.below`, `setBelow`.
7. A plate with notes sets no card's details and no list of where its parts live.
   - Rests on: the owner's rule that a page says one thing once; the house alone measures the list's height.
   - Considered: details on the cards as well, where they fit; keeping the list beside a figure over a band of notes
     without paths, with the engine weighing the list's height before it takes the band.
   - Chosen because: the note says what the card would say twice. A band shortens the column the list stands in, and
     a view without a summary has nothing to fall back on when the list no longer fits, so the house would refuse the
     page. Weighing the list in the engine copies the house's sizes, leadings and spaces of the list into a second
     place; leaving the list out is one condition, and the paths stand in the notes that carry them and in the index.
     Chosen by the implementing agent on 2026-12-01, the holder's decision on the review leaving the smaller change
     to it.
   - Applies to: `composePlates` (the notes' figure is of compact cards); the record's `places` (`record.mjs`).
8. The title block replaces the foot on every plate; the plate's number and the sheet's are one field.
   - Rests on: the probe's sample, which the owner found good on 2026-11-30; ISO 7200's data fields.
   - Considered: a separate sheet field, as the sample set it, which says the plate's number twice in one block and
     leaves no room for a legible locator on 5 of the 82 published plates.
   - Chosen because: the number of a plate is its sheet's number; one field reads "02 of 06" before the title. Labels
     are the edition's words in each language: the commit and the editors are named by the words the colophon and the
     title page use (`commit`, `edited`), the date as the commit's, and the license spelled "License", as the holder
     decided on 2026-12-01 on the review; only the fields the edition has no word for are the sheet's own. All twelve
     published editions build with these fields (2026-12-01); the widest block, ETHOS's English `overview`, comes
     within a few points of the body. A wider block is refused, as a key is. `sheetOf` reads the plate's number and their count from the plates' numbers it is given.
   - Applies to: `sheetOf` in `src/edition/record.mjs`, the `sheet` words in `src/edition/words.mjs`,
     `_title-block` in `house.typ`, `edition_title_block_too_long` in `src/refusal.json`.
9. The locator groups the parts by the first plate that draws them.
   - Rests on: the model has no overview figure of its parts: the overview draws a course whose stations are not
     parts, and an overview view draws 8 to 10 of 21 to 42; few views declare tiers.
   - Considered: the parts in the model's order, the sample's, whose squares name nothing; the overview view's figure
     in small blocks; the parts by declared tiers.
   - Chosen because: every work has plates, and a square under a plate's number says where a reader meets that part,
     which the cards on this plate name, so the locator places this plate's parts among the work's without saying
     their names twice; a part that no plate draws has no square. Two rows of squares keep it legible at 1600 pixels
     and within the line.
   - Applies to: `sheetOf`, `_title-block`.
10. The count of further paths is one word for the figure and the edition.
    - Rests on: the notes and the index count a part's paths past those they show alike.
    - Considered: a second copy in the figure's words.
    - Chosen because: one source a fact; the figure may not import the edition's words.
    - Applies to: `morePaths` in `src/locale.mjs`, leaving `src/edition/words.mjs`.
11. A note's details are set as a card sets them.
    - Rests on: in a language written without spaces between words, a card's details are a justified paragraph, every
      line but a detail's last spread to one measure (`spread.mjs`); a note says what the card would have said.
    - Considered: notes flush left, as first built, which left the spread to cards on plates without notes.
    - Chosen because: the holder decided on 2026-12-01 that Chinese and other CJK notes follow the cards' rule, one
      implementation and no second copy; the spread tests read the notes.
    - Applies to: `noteLines` in `notes.mjs`, which calls `spreadOf`; `_notes` in `house.typ`, which sets a run that
      names a measure through `_spread`, as it sets a card's.
12. Tiers carry letters, parts numbers.
    - Rests on: a plate with notes carries two marks in rings, a tier's and a part's; read as one series, tier 1 and
      part 1 name different things.
    - Considered: numbers for both, as before; letters only on plates with notes.
    - Chosen because: the holder decided on 2026-12-01 to follow the drawing sheet's convention, letters for zones
      and numbers for items, on every plate in tiers, so the rule does not change with the notes. After Z come AA and
      AB.
    - Applies to: `tierMark` and `tierLabels` in `src/poster/figure.mjs`.
13. The manifest's version stays 9.
    - Rests on: the rule of one delivery version (`docs/reference/data.md`): a later release may add a member or a key,
      removes none and changes the meaning of none.
    - Considered: raising the version to 10 for the reading `notes`.
    - Chosen because: the Change adds a plate's `notes` to its composition and the value `notes` to its reading, and
      removes or renames no key; every plate without notes reads as before. A reader that meets `notes` reads a plate
      whose notes stand where its reading stood. The holder took this on 2026-12-01 on the review.
    - Applies to: `DELIVERY_VERSION` in `src/manifest.mjs`, unchanged.

Where an extension joins: notes on a matrix or a radial figure would join `notesOf` as places of their own, in the
box `composePlates` gives those compositions; notes beside their cards would join the cards' boxes in the layout, not
this module.

## Risks / Trade-offs

- A plate whose notes do not fit keeps its blank; the record says why each place failed, which the owner reads as the
  next step rather than a hidden loss.
- The balance gates read the figure in its own box, which the notes narrow or shorten; the layout wraps the figure
  anew and its blanks move. On the 82 published plates the blank gate is missed on 45 against 46: six plates miss a
  gate they did not (the publisher's English `layout` and `models` and Chinese `page`, ETHOS's Chinese `commits` and
  `overview`, the Chinese proxy's `portability`), and eight no longer miss one
  (`docs/research/part-notes.md`). A miss refuses no plate (the requirement Balance gate), and the gates neither take
  nor refuse the notes; the blank inside a figure's own box stays open.
- Notes beside a figure narrow it; the order takes them only at the same type step and wiring, so they never shrink
  the figure's text, but its outline may cover less of its narrower box.
- The title block refuses a work whose fields and locator pass the body's width; the widest published block comes
  within a few points of it, so a work a few plates longer, or with a longer title, is refused rather than set smaller. The
  owner chose the sample's block, and the refusal stays.
- diagram-design refuses numbered call-outs with a key and lists title blocks as decoration; the owner chose both on
  2026-11-30, and the dissent is recorded here.
- No person has looked at every plate with notes; the census reads the engine's plates.
- Tier letters change the mark of every labelled tier, so the pages of every edition with such a plate change; the
  pinned digests that read them are recorded again.
