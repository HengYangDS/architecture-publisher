import assert from "node:assert/strict";
import test from "node:test";
import { checkModel } from "../src/build.mjs";
import { minimalModel, writeModel } from "./fixtures/models.mjs";

// A check gathers the warning of a view whose plate in tiers is set at the smallest type step: five tiers of five
// parts, whose long relation labels leave its figure no larger step, composed in about a second.

/** Six tiers of five parts each, every part feeding the part below it with a long label. */
function wideModel() {
  const words = "reads every manifest record before the";
  const ids = Array.from({ length: 30 }, (_, index) => `p${index}`);
  return minimalModel({
    components: ids.map((id, index) => ({ id, label: `Part ${index} ${words}` })),
    relations: ids.slice(5).map((id, index) => ({
      id: `r${index}`,
      from: ids[index],
      to: id,
      label: "feeds every record it reads to the next tier",
    })),
    views: [
      {
        id: "wide",
        tiers: Array.from({ length: 6 }, (_, tier) => ({
          id: `t${tier}`,
          label: `Tier ${tier}`,
          members: ids.slice(tier * 5, tier * 5 + 5),
        })),
      },
    ],
  });
}

test("a check carries the warning of a view in tiers set at the smallest type step", async (t) => {
  const { warnings } = await checkModel(await writeModel(t, wideModel()), { media: ["plates"] });
  assert.deepEqual(
    warnings.map(({ code, path, message }) => [code, path, message]),
    [
      [
        "plate_type_smallest",
        "/views/wide",
        'View wide is set at the smallest type step; its author could split it along its tiers: "Tier 0", "Tier 1", "Tier 2", "Tier 3", "Tier 4", "Tier 5".',
      ],
    ],
  );
});
