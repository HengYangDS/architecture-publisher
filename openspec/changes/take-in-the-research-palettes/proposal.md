# Take in the research palettes

## Why

The queue item `palettes-and-styles` says that the built-in palettes take in those the research of 2026-11-13 held
to the print rules. That research drew twelve palettes beside the four built in, each from a dated source, and the
committee of the same day kept them out of the house: some were too close to the built-in ones, and in some the hue
jumped from step to step and read as a category. Both of its reasons are now measures. Since 2026-12-09 a palette's
dye has four steps, one per age band, and the rules refuse a dye whose hue turns more than 60°; and the house already
holds two palettes, indigo and soot, as close as it accepts.

## What Changes

- Four palettes join the house, after the four it holds: 紫根 `gromwell`, 薰衣 `lavender`, 栗壳 `chestnut` and 刈安
  `kariyasu`. Each keeps the research's ground, ink, accent and its newest and oldest dye, and takes the two middle
  steps a third and two thirds of the way between those two in OKLab. Soot's middle steps, set on 2026-12-09, sit
  there to within one level of one channel.
- The other seven are left out, each for a measured reason the design gives: three break the rules, three are
  closer to a built-in palette than indigo is to soot, and one is that close to a palette taken in. The twelfth,
  bronze, is the built-in `patina` already.
- A model names any of the eight as its `palette`; the schema's set, the refusal of an unknown name, the model
  reference and the agent Skill follow the house, which they already read.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: a model's `palette` names one of the house's built-in palettes, which the house lists,
  rather than one of four the requirement names; the custom palette rules hold every built-in palette, not four; and
  their scenarios cite the paths the loader reports today rather than those under the retired `edition`.

## Impact

Changed: `src/house.json` (`palettes` alone), `src/model/schema.json`, `docs/reference/model.md` and
`skills/architecture-publisher/SKILL.md` (written from the house), the tests and the fixture that state the list of
names, and `CHANGELOG.md`. No model's format changes, no palette a model names today changes, and no work's plate
changes; the house class's digest in each manifest does, as the house file does.

Queue: `palettes-and-styles`.
