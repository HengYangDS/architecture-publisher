# Tasks

## 1. The layer

- [x] 1.1 Declare the house's page styles in `src/house.json` as `styles`, its first `register` declaring no value;
      done when `HOUSE.styles` holds `register` alone and `house.json` is formatted by the repository's formatter.
- [x] 1.2 Read a model's `edition.style` in `src/model/edition.mjs`, keeping `STYLES` beside `PALETTES` and
      refusing a name the house does not hold with `model_style_unknown`; done when a model naming `register` is
      accepted with `style: "register"`, one naming no style has `style: null`, and one naming `cards` is refused at
      `/edition/style` with the message listing `register`.
- [x] 1.3 State `edition.style` in `src/model/schema.json` and fill its enumeration from `house.json` in
      `tools/docs/references/model.mjs`; done when `node tools/docs/references.mjs --write` leaves the schema's enum as
      `["register"]` and `--check` reports no drift.

## 2. The records

- [x] 2.1 Register `model_style_unknown` in `src/refusal.json` and regenerate `docs/reference/model.md` and
      `docs/reference/refusals.md`; done when both documents name the field and the refusal and `--check` passes.

## 3. Acceptance

- [x] 3.1 Hold the suite to the change: `edition-style`, `model-input`, `one-source-tokens`, `poster-part` and
      `style` pass, and the failure set of the whole suite equals that of the untouched base. Done on 2026-12-10: the
      whole suite ran 946 tests with none failing, the base's eight failures being its own environment's (a copy whose
      dependencies were not installed by `npm ci`), so the change adds none.
- [x] 3.2 Prove no delivered byte changes: build one published work from the base and from the change and compare
      every delivered file; done when the PDFs are equal after their build-time fields are normalised and every other
      file is byte-identical, the manifest's `supplies.house` digest and the `edition` object aside.
- [x] 3.3 Run the repository's static checks on the change: Prettier, ESLint, types, module boundaries, generated
      inputs and strict OpenSpec validation of this Change.
