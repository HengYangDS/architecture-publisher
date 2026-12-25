/**
 * A view's parts and the bundles it names: a part is a component id, or a group id for a group drawn as one part (a
 * bundle). A bundle holds at least two members, and a view does not also draw a member of the group as a part of its
 * own. The loader keeps its own checks and problem codes; this module holds the checks that read the group list.
 */

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Check a view's or a tier's parts: component ids, or group ids for a bundle.
 * @param {{ add: (code: string, path: string, message: string) => void }} problems
 * @param {unknown} value
 * @param {string} path
 * @param {Set<string>} componentIds
 * @param {Set<string>} groupIds
 * @param {number} least
 */
export function checkParts(problems, value, path, componentIds, groupIds, least) {
  if (!Array.isArray(value) || value.length < least) {
    problems.add(
      "model_references_invalid",
      path,
      `must be a non-empty list of component or group ids`,
    );
    return [];
  }
  const seen = new Set();
  value.forEach((item, index) => {
    if (seen.has(item))
      problems.add("model_reference_duplicate", `${path}/${index}`, `repeats part ${item}`);
    seen.add(item);
    if (!componentIds.has(item) && !groupIds.has(item))
      problems.add(
        "model_reference_unknown",
        `${path}/${index}`,
        `names no declared component or group`,
      );
  });
  return value;
}

/** The parts a view draws as themselves, with their paths: its members, or its inline tiers' members; a tier named
 * by a group's id draws the group's members in its row. */
function partsOf(entry, path, groups) {
  const parts = [];
  if (Array.isArray(entry.members))
    entry.members.forEach((id, index) => parts.push({ id, path: `${path}/members/${index}` }));
  if (Array.isArray(entry.tiers))
    entry.tiers.forEach((tier, at) => {
      if (typeof tier === "string") {
        const group = groups.get(tier);
        if (group) for (const id of group.members) parts.push({ id, path: `${path}/tiers/${at}` });
      } else if (isRecord(tier) && Array.isArray(tier.members))
        tier.members.forEach((id, index) =>
          parts.push({ id, path: `${path}/tiers/${at}/members/${index}` }),
        );
    });
  return parts;
}

/** A view that names a group as one part (a bundle): the group holds at least two members, and the view does not also
 * draw a member of it as a part of its own. */
export function checkBundles(problems, entry, path, groups) {
  const parts = partsOf(entry, path, groups);
  const named = parts.filter(({ id }) => groups.has(id));
  for (const { id, path: where } of named) {
    const group = groups.get(id);
    if (group.members.length < 2)
      problems.add(
        "model_view_bundle_small",
        where,
        `names group ${id} as one part, but it holds one component; a bundle holds at least two`,
      );
    const reported = new Set();
    for (const part of parts)
      if (part.id !== id && group.members.includes(part.id) && !reported.has(part.path)) {
        reported.add(part.path);
        problems.add(
          "model_view_bundle_overlap",
          part.path,
          `is a member of group ${id}, which this view also names as one part; name the group or its members, not both`,
        );
      }
  }
}
