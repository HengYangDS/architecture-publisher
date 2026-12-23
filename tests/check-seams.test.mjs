import assert from "node:assert/strict";
import test from "node:test";
import { checkModel } from "../src/build.mjs";
import { minimalModel, writeModel } from "./fixtures/models.mjs";

// A check gathers the warning of a view that sets the work's names smaller: tiers of six parts, whose rows cross too
// deep for the region at the largest type step.

/** Three tiers of six parts each, every part feeding the part below it. */
function wideModel() {
  const ids = Array.from({ length: 18 }, (_, index) => `p${index}`);
  return minimalModel({
    components: ids.map((id, index) => ({ id, label: `Part ${index}` })),
    relations: ids.slice(6).map((id, index) => ({
      id: `r${index}`,
      from: ids[index],
      to: id,
      label: "feeds",
    })),
    views: [
      {
        id: "wide",
        tiers: Array.from({ length: 3 }, (_, tier) => ({
          id: `t${tier}`,
          label: `Tier ${tier}`,
          members: ids.slice(tier * 6, tier * 6 + 6),
        })),
      },
    ],
  });
}

test("a check carries the warning of a view that sets the work's names smaller", async (t) => {
  const { warnings } = await checkModel(await writeModel(t, wideModel()), { media: ["plates"] });
  assert.deepEqual(
    warnings.map(({ code, path, message }) => [code, path, message]),
    [
      [
        "plate_type_reduced",
        "/views/wide",
        'View wide sets the work\'s names at 12 pt and not at 13.3, since its rows do not stand there. Its author could split it along its tiers: "Tier 0", "Tier 1", "Tier 2".',
      ],
    ],
  );
});
