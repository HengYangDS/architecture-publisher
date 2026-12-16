## MODIFIED Requirements

### Requirement: History-preserving repository rename

The repository rename SHALL preserve commit history and signed historical tags. The local checkout and the GitHub
repository SHALL be renamed only through an explicit bounded migration after accepted source closeout, with remote and
path readback.

#### Scenario: The current product is renamed

- **WHEN** the accepted source is migrated to a new repository identity
- **THEN** every historical commit and tag remains reachable
- **AND** the selected local path, remote repository path, default branch, package metadata, and clone URL are
  verified independently

#### Scenario: Historical release content is inspected

- **WHEN** a reader selects an alpha.7 tag in the maintainer's checkout
- **THEN** its signed tag and tagged commit remain unchanged, and the commit is in GitHub's history
- **AND** the changelog identifies that release under its predecessor product identity
- **AND** the alpha release notes and assets that the deleted GitLab project held are not kept, by the owner's
  choice of 2026-12-16
