import { afterEach, expect, test } from "vitest";
import "../src/index.js";
import type { HexInput } from "../src/components/hex-input.js";
import type { HexSelect } from "../src/components/hex-select.js";
import type { HexAutocomplete } from "../src/components/hex-autocomplete.js";
import type { HexToggleGroup } from "../src/components/hex-toggle-group.js";

const mounted: HTMLElement[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

async function form(html: string) {
  const f = document.createElement("form");
  f.innerHTML = html;
  document.body.append(f);
  mounted.push(f);
  await Promise.all(
    [...f.querySelectorAll("*")]
      .filter((e): e is HTMLElement & { updateComplete: Promise<unknown> } => "updateComplete" in e)
      .map((e) => e.updateComplete),
  );
  return f;
}

const entries = (f: HTMLFormElement) => Object.fromEntries(new FormData(f).entries());

test("a named input contributes its value to the submitted form", async () => {
  const f = await form(`<hex-input name="cluster"></hex-input>`);
  const input = f.querySelector("hex-input") as HexInput;

  input.value = "prod-east";
  await input.updateComplete;

  expect(entries(f)).toEqual({ cluster: "prod-east" });
});

test("a select contributes the chosen option rather than its label", async () => {
  const f = await form(
    `<hex-select name="region"><option value="eu">Europe</option><option value="us">North America</option></hex-select>`,
  );
  const select = f.querySelector("hex-select") as HexSelect;

  select.value = "us";
  await select.updateComplete;

  expect(entries(f)).toEqual({ region: "us" });
});

test("an autocomplete contributes its value", async () => {
  const f = await form(`<hex-autocomplete name="tag"></hex-autocomplete>`);
  const ac = f.querySelector("hex-autocomplete") as HexAutocomplete;

  ac.value = "wolf";
  await ac.updateComplete;

  expect(entries(f)).toEqual({ tag: "wolf" });
});

test("a toggle group contributes its selected value", async () => {
  const f = await form(
    `<hex-toggle-group name="span"><hex-toggle value="day">Day</hex-toggle><hex-toggle value="week">Week</hex-toggle></hex-toggle-group>`,
  );
  const group = f.querySelector("hex-toggle-group") as HexToggleGroup;

  group.value = "week";
  await group.updateComplete;

  expect(entries(f)).toEqual({ span: "week" });
});

test("a toggle group leaves out values that match no toggle", async () => {
  const f = await form(
    `<hex-toggle-group name="span" value="ghost"><hex-toggle value="day">Day</hex-toggle></hex-toggle-group><hex-toggle-group name="level" multiple values="ghost,info"><hex-toggle value="info">Info</hex-toggle></hex-toggle-group>`,
  );

  expect([...new FormData(f).entries()]).toEqual([["level", "info"]]);
});

test("a multiple toggle group contributes one entry per pressed toggle, in toggle order", async () => {
  const f = await form(
    `<hex-toggle-group name="level" multiple><hex-toggle value="info">Info</hex-toggle><hex-toggle value="warn">Warn</hex-toggle><hex-toggle value="error">Error</hex-toggle></hex-toggle-group>`,
  );
  const group = f.querySelector("hex-toggle-group") as HexToggleGroup;

  group.values = ["error", "info"];
  await group.updateComplete;

  expect(new FormData(f).getAll("level")).toEqual(["info", "error"]);
});

test("an unnamed control contributes nothing", async () => {
  const f = await form(`<hex-input></hex-input>`);
  const input = f.querySelector("hex-input") as HexInput;
  input.value = "ignored";
  await input.updateComplete;

  expect(entries(f)).toEqual({});
});

test("a required control blocks the form until it has a value", async () => {
  const f = await form(`<hex-input name="a" required></hex-input>`);
  const input = f.querySelector("hex-input") as HexInput;

  expect(f.checkValidity()).toBe(false);

  input.value = "filled";
  await input.updateComplete;

  expect(f.checkValidity()).toBe(true);
});

test("a required select blocks the form until a choice is made", async () => {
  const f = await form(
    `<hex-select name="r" required><option value="eu">Europe</option></hex-select>`,
  );
  const select = f.querySelector("hex-select") as HexSelect;

  expect(f.checkValidity()).toBe(false);

  select.value = "eu";
  await select.updateComplete;

  expect(f.checkValidity()).toBe(true);
});

test("a required toggle group blocks the form until a toggle is picked", async () => {
  const f = await form(
    `<hex-toggle-group name="span" required value="ghost"><hex-toggle value="day">Day</hex-toggle></hex-toggle-group><hex-toggle-group name="optional"><hex-toggle value="day">Day</hex-toggle></hex-toggle-group>`,
  );
  const [group, optional] = f.querySelectorAll("hex-toggle-group") as NodeListOf<HexToggleGroup>;
  if (!group || !optional) throw new Error("missing groups");

  expect(optional.checkValidity()).toBe(true);
  expect(f.checkValidity()).toBe(false);

  group.value = "day";
  await group.updateComplete;

  expect(f.checkValidity()).toBe(true);
});

test("an error message makes the control invalid and is reported back", async () => {
  const f = await form(`<hex-input name="a"></hex-input>`);
  const input = f.querySelector("hex-input") as HexInput;

  input.value = "anything";
  input.error = "Not allowed";
  await input.updateComplete;

  expect(input.checkValidity()).toBe(false);
  expect(input.validationMessage).toBe("Not allowed");
  expect(f.checkValidity()).toBe(false);
});

test("resetting the form clears every control", async () => {
  const f = await form(
    `<hex-input name="a"></hex-input><hex-select name="b"><option value="eu">Europe</option></hex-select>`,
  );
  const input = f.querySelector("hex-input") as HexInput;
  const select = f.querySelector("hex-select") as HexSelect;

  input.value = "x";
  select.value = "eu";
  await Promise.all([input.updateComplete, select.updateComplete]);
  expect(entries(f)).toEqual({ a: "x", b: "eu" });

  f.reset();
  await Promise.all([input.updateComplete, select.updateComplete]);

  expect(entries(f)).toEqual({ a: "", b: "" });
});

test("resetting the form clears a toggle group", async () => {
  const f = await form(
    `<hex-toggle-group name="span"><hex-toggle value="day">Day</hex-toggle></hex-toggle-group><hex-toggle-group name="level" multiple><hex-toggle value="info">Info</hex-toggle></hex-toggle-group>`,
  );
  const [group, multiple] = f.querySelectorAll("hex-toggle-group") as NodeListOf<HexToggleGroup>;
  if (!group || !multiple) throw new Error("missing groups");
  group.value = "day";
  multiple.values = ["info"];
  await Promise.all([group.updateComplete, multiple.updateComplete]);
  expect(entries(f)).toEqual({ span: "day", level: "info" });

  f.reset();
  await Promise.all([group.updateComplete, multiple.updateComplete]);

  expect(entries(f)).toEqual({});
});

const settle = () => new Promise((r) => setTimeout(r));

test("a disabled fieldset disables the controls inside it until it is enabled again", async () => {
  const f = await form(
    `<fieldset><hex-input name="a"></hex-input><hex-input name="b" disabled></hex-input></fieldset>`,
  );
  const [free, own] = f.querySelectorAll("hex-input") as NodeListOf<HexInput>;
  if (!free || !own) throw new Error("missing inputs");
  const fieldset = f.querySelector("fieldset") as HTMLFieldSetElement;
  const native = (el: HexInput) => (el.renderRoot.querySelector("input") as HTMLInputElement).disabled;

  fieldset.disabled = true;
  await settle();
  expect([free.matches(":disabled"), native(free), getComputedStyle(free).opacity]).toEqual([true, true, "0.55"]);
  expect(entries(f)).toEqual({});

  fieldset.disabled = false;
  await settle();
  expect([free.matches(":disabled"), native(free), free.hasAttribute("disabled")]).toEqual([false, false, false]);
  expect([own.matches(":disabled"), native(own)]).toEqual([true, true]);
  expect(entries(f)).toEqual({ a: "" });
});

test("a custom validity message holds until it is cleared", async () => {
  const f = await form(`<hex-input name="a"></hex-input>`);
  const input = f.querySelector("hex-input") as HexInput;

  input.setCustomValidity("Taken");
  input.value = "changed";
  await input.updateComplete;
  expect([input.checkValidity(), input.validationMessage]).toEqual([false, "Taken"]);

  input.setCustomValidity("");
  expect(input.checkValidity()).toBe(true);
});

test("every control reports the form it belongs to", async () => {
  const f = await form(
    `<hex-input name="a"></hex-input><hex-select name="b"><option value="x">X</option></hex-select><hex-autocomplete name="c"></hex-autocomplete>`,
  );
  for (const tag of ["hex-input", "hex-select", "hex-autocomplete"]) {
    const el = f.querySelector(tag) as HexInput;
    expect(el.form).toBe(f);
  }
});
