import assert from "node:assert/strict";
import test from "node:test";
import { backOf } from "../src/plates/back.mjs";

const model = { locale: "en", components: [], overview: null };

test("the line back takes a title, else a label, else the part's label, and none where nothing names the view", () => {
  const components = [{ id: "core", label: "Core" }];
  const withOverview = (...blocks) => ({ ...model, components, overview: { blocks } });
  const back = (blocks) => backOf(withOverview(...blocks), ["files"], "Files", "Overview");
  assert.equal(back([{ view: "files", title: "Where each file goes" }]), "Where each file goes");
  assert.equal(back([{ view: "files", label: "Files at the pin" }]), "Files at the pin");
  assert.equal(back([{ view: "files", part: "core" }]), "Core");
  // Words that are the plate's own title give way to the plates' word for the overview.
  assert.equal(back([{ view: "files", title: "Files" }]), "Overview");
  // An element that names a view but carries no words of its own takes the plates' word for the overview.
  assert.equal(back([{ view: "files" }]), "Overview");
  assert.equal(back([{ view: "other" }]), null);
});
