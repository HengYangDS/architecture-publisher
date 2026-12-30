# Declare the accepted_ff release mirror

## Why

`main` is the release branch and `dev` the accepted branch. In this repository local `main` still
stands at `da6c5ce` while `dev` advanced to `2944cb4`; without a mirror declaration a closeout moves
only the accepted branch and the release branch lags. Every other managed repository already
declares `[release] mirror = "accepted_ff"` in `.ethos/release.toml`.

## What Changes

- `.ethos/release.toml`: a `[release]` table gains `mirror = "accepted_ff"`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Configuration only; `skip_specs: true`.

## Impact

`.ethos/release.toml` only. No runtime code, tests or publication peers change.
