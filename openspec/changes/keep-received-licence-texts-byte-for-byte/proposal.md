## Why

The proposal jobs of the LikeC4 lane refused the declared digest of IBM Plex Sans's licence text on both Forges
(2026-11-30). Its upstream publishes the text with CRLF line endings, and the declared digest is the published
text's; `.gitattributes` gives every file `text=auto eol=lf`, so Git stored the text as LF. The lane's supply check
read its working copy, which held the published bytes, and passed; a Forge's job reads a checkout, which holds what
Git stored. The received licence texts are third-party supply, which this repository otherwise keeps byte for byte.

## What Changes

- `.gitattributes` marks `tools/supply/licenses/**` `-text`, beside the rest of the received supply, and Git stores
  IBM Plex's text with its CRLF line endings, as published.
- No declared digest, notice or supply file changes: they name the published bytes already.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

`.gitattributes` and `tools/supply/licenses/ibm-plex-sans-3.201-LICENSE.txt`. The first Change's archive is left as
it is. The lane's proposal ref, `proposal/take-likec4-1-61-and-name-its-carried-works`, carries this Change after the
first, and the two land together.

Queue: `maintenance`.
