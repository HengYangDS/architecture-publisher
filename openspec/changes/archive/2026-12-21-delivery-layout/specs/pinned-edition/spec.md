## MODIFIED Requirements

### Requirement: The delivered model

Every delivery SHALL hold `data/model.json`, in `data/`: the bytes of the model the build read, unchanged. Its
digest in the manifest's artifacts SHALL equal the digest the manifest records for the model.

#### Scenario: The model's bytes

- **WHEN** a model is built
- **THEN** the delivery's `data/model.json` is byte for byte the model file the build was given
- **AND** its SHA-256 is the manifest's `model.sha256`

#### Scenario: A build of one medium

- **WHEN** a model is built with `--media page`
- **THEN** the delivery holds `data/model.json`

### Requirement: The pinned plates as data

Every delivery SHALL hold `data/<model id>.json`, the pinned plates as data in `data/`, with the members the data's
schema states, in its order: `guide` only when the model names one and `overview` only when the build sets one.
The data's schema SHALL be the format's statement of them, which the tests hold the data to. Its
`delivery` SHALL state the format and version the manifest states, and its `model` the file, digest, size, format
and version of the delivered model.

#### Scenario: The members

- **WHEN** a model with a guide and an overview is built with its checkout
- **THEN** the data holds every member the data's schema states, in that order

#### Scenario: A build of the page alone

- **WHEN** a model is built with `--media page`
- **THEN** the data holds every statement, fact and row of evidence, an empty list of plates and no overview

#### Scenario: A member the data writes otherwise

- **WHEN** the data writes its members in an order or a set the data's schema does not state
- **THEN** the test suite fails
