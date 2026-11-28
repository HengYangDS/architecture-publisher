## 1. Binding

- [ ] 1.1 Declare ETHOS 0.2.0-beta.12 in `.config/mise/config.toml` and rewrite the lock with native `mise lock`. Done when the lock holds 0.2.0-beta.12 with the release's digests and the same tools and platforms as before.
- [ ] 1.2 Install the locked console and run `hook install`. Done when it passes with the 0.2.0-beta.12 runtime and `ethos status` reads under it.
- [ ] 1.3 Check the pipelines' projection. Done when `ethos lane project --check` passes under 0.2.0-beta.12.

## 2. Record

- [ ] 2.1 Record the move under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes.
