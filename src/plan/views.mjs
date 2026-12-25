import { Refusal, refuse } from "../refusal.mjs";
import { wordsOf } from "../locale.mjs";

/**
 * A view is the unit both media render: its components, its relations,
 * optional ordered tiers and the composition its author names for its plate, if
 * any. Context components are neighbors shown for orientation.
 * @typedef {{ id: string, label: string, kind: string | null, details: Array<[string, string[]]>,
 *   status: string | null, files: string[], context?: boolean, group?: boolean }} ViewComponent
 * @typedef {{ id: string, from: string, to: string, label: string,
 *   details: Array<[string, string[]]>, status: string | null, files: string[],
 *   relations?: string[] }} ViewRelation
 * @typedef {{ id: string, title: string, question: string, summary: string | null,
 *   origin: "declared" | "complete" | "overview" | "group",
 *   tiers: Array<{ id: string, label: string, members: string[] }> | null,
 *   composition?: "tiers" | "matrix" | "radial" | "spine" | null,
 *   components: ViewComponent[], relations: ViewRelation[] }} View
 */

const byIds = (items) => new Map(items.map((item) => [item.id, item]));

function viewOf(model, base, memberIds, tiers, contextIds = []) {
  const members = new Set(memberIds);
  const context = new Set(contextIds.filter((id) => !members.has(id)));
  const shown = new Set([...members, ...context]);
  const components = model.components
    .filter(({ id }) => shown.has(id))
    .map((component) => (context.has(component.id) ? { ...component, context: true } : component));
  const relations = model.relations.filter(
    ({ from, to }) => shown.has(from) && shown.has(to) && (members.has(from) || members.has(to)),
  );
  return {
    id: base.id,
    title: base.title ?? model.title,
    question: base.question ?? model.question,
    summary: base.summary ?? null,
    origin: base.origin,
    tiers,
    composition: base.composition ?? null,
    components,
    relations,
  };
}

/** @returns {View[]} */
function declaredViews(model) {
  return model.views.map((view) => {
    const groups = byIds(model.groups ?? []);
    const listed = view.tiers ? view.tiers.flatMap(({ members: ids }) => ids) : view.members;
    const bundles = listed.filter((id) => groups.has(id)).map((id) => groups.get(id));
    if (!bundles.length) {
      const members = view.tiers ? view.tiers.flatMap(({ members: ids }) => ids) : view.members;
      return viewOf(model, { ...view, origin: "declared" }, members, view.tiers);
    }
    return bundledViewOf(model, view, bundles);
  });
}

/**
 * A declared view that names one or more groups as parts (bundles): each group stands as one card, relations that
 * touch its members fold onto the card (relations within one bundle are the expansion view's), and the remaining
 * relations aggregate one to an ordered pair as an overview's do. The view names the bundles it drew, so the plan
 * can set each one's expansion view after it.
 * @param {any} model
 * @param {any} view
 * @param {Array<{ id: string, label: string, members: string[] }>} bundles
 */
function bundledViewOf(model, view, bundles) {
  const words = wordsOf(model.locale);
  const components = byIds(model.components);
  const bundleIds = new Set(bundles.map(({ id }) => id));
  const listed = view.tiers ? view.tiers.flatMap(({ members: ids }) => ids) : view.members;
  const memberIds = new Set(listed.filter((id) => !bundleIds.has(id)));
  const owner = new Map();
  for (const group of bundles)
    for (const id of group.members) if (!owner.has(id)) owner.set(id, group.id);
  const shown = new Set([...memberIds, ...owner.keys()]);
  const map = (id) => owner.get(id) ?? id;
  const nodes = [
    ...bundles.map((group) => ({
      id: group.id,
      label: group.label,
      kind: null,
      details: [[words.includes, group.members.map((id) => components.get(id).label)]],
      status: null,
      files: [],
      group: true,
    })),
    ...model.components.filter(({ id }) => memberIds.has(id)),
  ];
  // Relations fold onto the card and aggregate one to an ordered pair as the overview's do: one relation to the
  // pair, the labels of all it stands for joined, the original ids kept.
  const pairs = new Map();
  for (const relation of model.relations) {
    if (!shown.has(relation.from) || !shown.has(relation.to)) continue;
    const from = map(relation.from);
    const to = map(relation.to);
    if (from === to) continue;
    const key = `${from}\u0000${to}`;
    if (!pairs.has(key)) pairs.set(key, { from, to, labels: [], relations: [] });
    const pair = pairs.get(key);
    if (!pair.labels.includes(relation.label)) pair.labels.push(relation.label);
    pair.relations.push(relation.id);
  }
  const relations = [...pairs.values()].map((pair, index) => ({
    id: `${view.id}-${index + 1}`,
    from: pair.from,
    to: pair.to,
    label: pair.labels.join(" / "),
    details: pair.relations.length > 1 ? [[words.relations, [String(pair.relations.length)]]] : [],
    status: null,
    files: [],
    relations: pair.relations,
  }));
  return {
    id: view.id,
    title: view.title ?? model.title,
    question: view.question ?? model.question,
    summary: view.summary ?? null,
    origin: "declared",
    tiers: view.tiers ?? null,
    composition: view.composition ?? null,
    components: nodes,
    relations,
    bundles: bundles.map(({ id }) => id),
  };
}

/**
 * One node per group plus ungrouped components; one aggregated relation per
 * ordered pair. The overview takes the id `overview`, or the first numbered one
 * no group takes, since each group's own view takes the group's id.
 */
function overviewView(model) {
  const words = wordsOf(model.locale);
  const taken = new Set(model.groups.map(({ id }) => id));
  let id = "overview";
  for (let suffix = 2; taken.has(id); suffix += 1) id = `overview-${suffix}`;
  const owner = new Map();
  for (const group of model.groups) for (const member of group.members) owner.set(member, group.id);
  const components = byIds(model.components);
  const nodes = [
    ...model.groups.map((group) => ({
      id: group.id,
      label: group.label,
      kind: null,
      details: [[words.includes, group.members.map((id) => components.get(id).label)]],
      status: null,
      files: [],
      group: true,
    })),
    ...model.components.filter(({ id }) => !owner.has(id)),
  ];
  const pairs = new Map();
  for (const relation of model.relations) {
    const from = owner.get(relation.from) ?? relation.from;
    const to = owner.get(relation.to) ?? relation.to;
    if (from === to) continue;
    const key = `${from}\u0000${to}`;
    if (!pairs.has(key)) pairs.set(key, { from, to, labels: [], relations: [] });
    const pair = pairs.get(key);
    if (!pair.labels.includes(relation.label)) pair.labels.push(relation.label);
    pair.relations.push(relation.id);
  }
  const relations = [...pairs.values()].map((pair, index) => ({
    id: `overview-${index + 1}`,
    from: pair.from,
    to: pair.to,
    label: pair.labels.join(" / "),
    details: pair.relations.length > 1 ? [[words.relations, [String(pair.relations.length)]]] : [],
    status: null,
    files: [],
    relations: pair.relations,
  }));
  return {
    id,
    title: model.title,
    question: model.question,
    summary: null,
    origin: /** @type {const} */ ("overview"),
    tiers: null,
    components: nodes,
    relations,
  };
}

function groupViews(model) {
  return model.groups.map((group) => groupView(model, group, true));
}

/**
 * A group's own view: its members drawn in full. A group's view in the no-views plan shows its neighbours for
 * context; an expansion view after a view that bundled it shows the members alone.
 */
function groupView(model, group, context) {
  const members = new Set(group.members);
  const neighbors = context
    ? model.relations.flatMap(({ from, to }) =>
        members.has(from) && !members.has(to)
          ? [to]
          : members.has(to) && !members.has(from)
            ? [from]
            : [],
      )
    : [];
  return viewOf(
    model,
    { id: group.id, title: group.label, question: null, origin: "group" },
    group.members,
    null,
    neighbors,
  );
}

/**
 * Choose the views to render. `admit` composes one view as a plate and reports its size.
 * @param {any} model
 * @param {(view: View) => Promise<{ fits: boolean, width: number, height: number }>} admit
 */
export async function planViews(model, admit) {
  if (model.views) {
    // A bundle's expansion view (the group's own view) stands right after the first view that draws it.
    const planned = [];
    for (const view of declaredViews(model)) {
      planned.push(view);
      for (const id of /** @type {any} */ (view).bundles ?? []) {
        if (planned.some((one) => one.id === id)) continue;
        const group = model.groups.find((/** @type {any} */ one) => one.id === id);
        planned.push(groupView(model, group, false));
      }
    }
    await admitAll(planned, admit);
    return planned;
  }
  const complete = viewOf(
    model,
    { id: "architecture", origin: "complete" },
    model.components.map(({ id }) => id),
    null,
  );
  const measured = await measure(complete, admit);
  if (measured.fits) return [complete];
  if (!model.groups.length)
    refuse(
      "plan_requires_structure",
      unadmitted(complete, measured, "Add groups or declare views."),
      measured.refusal ? viewProblems(complete, measured) : [],
    );
  const views = [overviewView(model), ...groupViews(model)];
  await admitAll(views, admit);
  return views;
}

/**
 * The components no planned view draws as itself and the relations no planned view
 * draws, alone or within an overview's aggregated relation.
 * @param {any} model
 * @param {View[]} views
 */
export function undrawnStatements(model, views) {
  const components = new Set();
  const relations = new Set();
  for (const view of views) {
    for (const component of view.components) if (!component.group) components.add(component.id);
    for (const relation of view.relations)
      for (const id of relation.relations ?? [relation.id]) relations.add(id);
  }
  return {
    components: model.components.filter(({ id }) => !components.has(id)).map(({ id }) => id),
    relations: model.relations.filter(({ id }) => !relations.has(id)).map(({ id }) => id),
  };
}

/**
 * @typedef {{ fits: boolean, width?: number, height?: number, refusal?: Refusal }} Measurement
 */

/**
 * Admit one view. A view whose layout or composition is refused is not admitted;
 * its refusal is kept so that the plan can report every unadmitted view.
 * @param {View} view
 * @param {(view: View) => Promise<Measurement>} admit
 * @returns {Promise<Measurement>}
 */
async function measure(view, admit) {
  try {
    return await admit(view);
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    return { fits: false, refusal: error };
  }
}

/**
 * Refuse with the first unadmitted view's refusal, naming that view, and with the
 * problems of every unadmitted view under its `/views/<id>` path.
 */
async function admitAll(views, admit) {
  const refused = [];
  for (const view of views) {
    const measured = await measure(view, admit);
    if (!measured.fits) refused.push({ view, measured });
  }
  if (!refused.length) return;
  const [{ view, measured }, ...others] = refused;
  const ids = others.map(({ view: other }) => other.id);
  const rest = ids.length
    ? ` ${ids.length === 1 ? "View" : "Views"} ${series(ids)} ${ids.length === 1 ? "is" : "are"} refused too.`
    : "";
  refuse(
    measured.refusal?.code ?? "plan_not_admitted",
    (measured.refusal
      ? `View ${view.id}: ${measured.refusal.message}`
      : `View ${view.id} does not fit the plates' body.`) + rest,
    refused.flatMap((each) => viewProblems(each.view, each.measured)),
  );
}

/**
 * @param {View} view
 * @param {Measurement} measured
 * @returns {Array<import("../refusal.mjs").Problem>}
 */
function viewProblems(view, measured) {
  if (measured.refusal) {
    // A problem already placed under its view, or at a part of the model, keeps its path.
    const under = `/views/${view.id}`;
    return measured.refusal.problems.map((problem) => ({
      ...problem,
      path: [under, "/components/", "/groups/", "/kinds/"].some((own) =>
        problem.path?.startsWith(own),
      )
        ? problem.path
        : `${under}${problem.path ?? ""}`,
    }));
  }
  return [
    {
      code: "view_not_admitted",
      path: `/views/${view.id}`,
      message: oversized(view, measured, "Split the view or reduce its components."),
    },
  ];
}

/** @param {View} view @param {Measurement} measured @param {string} remedy */
function unadmitted(view, measured, remedy) {
  if (!measured.refusal) return oversized(view, measured, remedy);
  return (
    `View ${view.id} with ${view.components.length} components and ${view.relations.length} ` +
    `relations cannot be laid out: ${measured.refusal.message} ${remedy}`
  );
}

/** @param {View} view @param {Measurement} measured @param {string} remedy */
function oversized(view, measured, remedy) {
  return (
    `View ${view.id} with ${view.components.length} components and ` +
    `${view.relations.length} relations cannot be laid out on a ` +
    `${measured.width} × ${measured.height} px plate. ${remedy}`
  );
}

/** "a", "a and b", "a, b and c". */
const series = (items) =>
  items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
