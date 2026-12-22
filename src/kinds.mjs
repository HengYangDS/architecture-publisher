import fs from "node:fs";
import { wordsOf } from "./locale.mjs";

/**
 * How each category of the model looks in every medium, the category of a part that names no kind, and a group's
 * look: the table beside this module (src/categories.json), read once and read-only. The units that draw do not read
 * the model, so the model's schema states the categories and the default one as this table does: they are written
 * from it, as is the model reference's table of categories.
 * @type {{ categories: Readonly<Record<string, { letter: string, icon: string, archify: string,
 *   outside: boolean, accent: boolean }>>,
 *   kindless: string, group: { icon: string, category: string } }}
 */
const LOOKS = JSON.parse(
  fs.readFileSync(new URL("./categories.json", import.meta.url), "utf8"),
  (_key, value) => (value && typeof value === "object" ? Object.freeze(value) : value),
);
/**
 * How each category looks: its sheet design letter, its default icon, Archify's type, whether it lies outside and
 * whether it takes the accent.
 */
export const CATEGORY_LOOKS = LOOKS.categories;
/** The category of a part that names no kind: the model's default category. */
const KINDLESS_CATEGORY = LOOKS.kindless;
/**
 * The role a kind's colour block takes when a style fills parts by their kind's category (`fill: "kind"`): the
 * accent for the category the house marks with the accent, the ink for one outside the system, the paper for the
 * database, and the field for every other.
 * @param {string} category
 * @returns {"accent" | "ink" | "paper" | "field"}
 */
export function fillRoleOf(category) {
  const look = CATEGORY_LOOKS[category];
  return look?.accent
    ? "accent"
    : look?.outside
      ? "ink"
      : category === "database"
        ? "paper"
        : "field";
}
/** How a group that stands for its members looks: its own icon, and the category whose look it takes. */
const GROUP_LOOK = LOOKS.group;

/**
 * How one view component is presented in every medium: its legend entry,
 * category, sheet design letter, icon and whether it lies outside the described system.
 * @param {{ locale?: string,
 *   kinds: Array<{ id: string, label: string, category: string, icon: string | null, letter?: string | null }> }} model
 * @param {{ kind: string | null, group?: boolean }} component
 */
export function presentation(model, component) {
  const words = wordsOf(model.locale);
  if (component.group)
    return {
      kind: "group",
      label: words.group,
      category: GROUP_LOOK.category,
      letter: CATEGORY_LOOKS[GROUP_LOOK.category].letter,
      icon: GROUP_LOOK.icon,
      outside: false,
    };
  const kind = model.kinds.find(({ id }) => id === component.kind);
  const category = kind?.category ?? KINDLESS_CATEGORY;
  const look = CATEGORY_LOOKS[category];
  return {
    kind: kind?.id ?? "component",
    label: kind?.label ?? words.component,
    category,
    // A drawing sheet letters a part by its kind, the way the prototype's sheet parts its media M1, M2, M3; a kind
    // that names no letter takes its category's.
    letter: kind?.letter ?? look.letter,
    icon: kind?.icon ?? look.icon,
    outside: look.outside,
  };
}
