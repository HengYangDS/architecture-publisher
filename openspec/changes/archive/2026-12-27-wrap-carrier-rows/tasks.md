## 1. Wrap the carrier rows

- [x] 1.1 In `src/overview/house.typ`, wrap the shared-directories count line to the body width and paginate the
      register by its measured row heights; done when a shared directory naming several parts builds and continues on
      a further page with its range.
- [x] 1.2 Wrap a part's directory line to its half, grow the row by the lines it wraps and paginate by measured row
      heights; done when a part with several directories builds with its full directory line.
- [x] 1.3 Wrap the change page's summary and account notes to their half and paginate by each item's measured height;
      done when a work naming many unchanged parts and unowned directories builds.
- [x] 1.4 Keep a refusal for an unbreakable piece wider than its column in each of the three places; done when the
      fit tests assert the refusal for one long word and the acceptance for a long line that wraps.

## 2. Specification and verification

- [x] 2.1 Update the `edition-delivery` specification's fit and column-width requirements for the three wrapped
      places; done when `openspec validate wrap-carrier-rows --strict` passes.
- [x] 2.2 Run the full checks on the committed head; done when `mise run check` passes (1107 tests, coverage
      thresholds met, package checked).

Workflow follow-up, not tasks: archive, one full proof of the archive head, landing on `dev`, closeout, the Lane's
retirement, the rebuild of the twelve published deliveries with the landed head and the visual check of their
structure, history and change pages.
