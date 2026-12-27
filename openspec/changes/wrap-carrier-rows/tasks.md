## 1. Wrap the carrier rows

- [ ] 1.1 In `src/overview/house.typ`, wrap the shared-directories count line to the body width and paginate the
      register by its measured row heights; done when a shared directory naming several parts builds and continues on
      a further page with its range.
- [ ] 1.2 Wrap a part's directory line to its half, grow the row by the lines it wraps and paginate by measured row
      heights; done when a part with several directories builds with its full directory line.
- [ ] 1.3 Wrap the change page's summary and account notes to their half and paginate by each item's measured height;
      done when a work naming many unchanged parts and unowned directories builds.
- [ ] 1.4 Keep a refusal for an unbreakable piece wider than its column in each of the three places; done when the
      fit tests assert the refusal for one long word and the acceptance for a long line that wraps.

## 2. Specification and verification

- [ ] 2.1 Update the `edition-delivery` specification's fit and column-width requirements for the three wrapped
      places; done when `openspec validate` passes.
- [ ] 2.2 Run the full checks and the full proof on the archived head; done when `mise run check` passes and
      `ethos prove --full --execute` reports pass proven.
- [ ] 2.3 Rebuild the twelve published deliveries with the landed head and check the structure, history and change
      pages of the rebuilt editions visually; done when each build reports `ok: true` and the pages are read.
