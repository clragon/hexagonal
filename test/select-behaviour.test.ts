import { afterEach, expect, test } from "vitest";
import "../src/components/hex-select.js";
import type { HexSelect } from "../src/components/hex-select.js";
import type { HexOption } from "../src/components/hex-option.js";

const mounted: HexSelect[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

async function select(inner: string, props: Partial<HexSelect> = {}) {
  const el = document.createElement("hex-select") as HexSelect;
  el.innerHTML = inner;
  Object.assign(el, props);
  document.body.append(el);
  mounted.push(el);
  await el.updateComplete;
  await tick();
  await el.updateComplete;
  return el;
}

const REGIONS = `<option value="eu">Europe</option><option value="us">North America</option><option value="ap">Asia Pacific</option>`;

const RICH = `<hex-option value="eu" label="Europe"></hex-option><hex-option value="us" label="North America"></hex-option><hex-option value="ap" label="Asia Pacific"></hex-option>`;

const trigger = (el: HexSelect) => el.renderRoot.querySelector("button") as HTMLButtonElement;
const shownValue = (el: HexSelect) =>
  el.renderRoot.querySelector(".value")?.textContent?.trim() ?? "";
const key = (el: HexSelect, k: string) =>
  trigger(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("the trigger reports collapsed until it is opened", async () => {
  const el = await select(REGIONS);
  expect(trigger(el).getAttribute("aria-expanded")).toBe("false");

  trigger(el).click();
  await el.updateComplete;

  expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
});

test("clicking the trigger again closes it", async () => {
  const el = await select(REGIONS);
  trigger(el).click();
  await el.updateComplete;
  trigger(el).click();
  await el.updateComplete;

  expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
});

test("arrow down opens the list and highlights the first option", async () => {
  const el = await select(REGIONS);
  key(el, "ArrowDown");
  await tick(20);

  expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(0);
});

test("arrow up opens the list and highlights the last option", async () => {
  const el = await select(REGIONS);
  key(el, "ArrowUp");
  await tick(20);

  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(2);
});

test("opening an already-chosen select highlights the current choice", async () => {
  const el = await select(REGIONS, { value: "ap" });
  key(el, "ArrowDown");
  await tick(20);

  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(2);
});

test("enter commits the highlighted option and closes", async () => {
  for (const inner of [REGIONS, RICH]) {
    const el = await select(inner);
    key(el, "ArrowDown");
    await tick(20);
    key(el, "ArrowDown");
    key(el, "Enter");
    await tick(20);

    expect(el.value).toBe("us");
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
  }
});

test("committing a choice announces it once with the new value", async () => {
  const el = await select(REGIONS);
  const seen: string[] = [];
  el.addEventListener("hex-change", (e) => seen.push((e as CustomEvent).detail.value));

  key(el, "ArrowDown");
  await tick(20);
  key(el, "Enter");
  await tick(20);

  expect(seen).toEqual(["eu"]);
});

test("re-choosing the value already set announces nothing", async () => {
  const el = await select(REGIONS, { value: "eu" });
  const seen: string[] = [];
  el.addEventListener("hex-change", (e) => seen.push((e as CustomEvent).detail.value));

  key(el, "ArrowDown");
  await tick(20);
  key(el, "Enter");
  await tick(20);

  expect(seen).toEqual([]);
});

test("escape closes without changing the value", async () => {
  const el = await select(REGIONS, { value: "eu" });
  key(el, "ArrowDown");
  await tick(20);
  key(el, "ArrowDown");
  key(el, "Escape");
  await tick(20);

  expect(el.value).toBe("eu");
  expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
});

test("home and end jump to the ends of the list", async () => {
  const el = await select(REGIONS);
  key(el, "ArrowDown");
  await tick(20);
  key(el, "End");
  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(2);
  key(el, "Home");
  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(0);
});

test("typing a letter while closed opens the list on the matching option", async () => {
  const el = await select(REGIONS);
  key(el, "n");
  await tick(30);

  expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(1);
});

test("typing while open moves the highlight to the matching option", async () => {
  const el = await select(REGIONS);
  key(el, "ArrowDown");
  await tick(20);
  key(el, "a");
  await tick(10);

  expect(el.renderRoot.querySelector("hex-listbox")!.activeIndex).toBe(2);
});

test("the placeholder shows until a choice is made", async () => {
  const el = await select(REGIONS, { placeholder: "Choose a region" });
  expect(shownValue(el)).toBe("Choose a region");

  el.value = "us";
  await el.updateComplete;

  expect(shownValue(el)).toBe("North America");
});

test("a disabled option cannot be committed", async () => {
  const el = await select(
    `<option value="eu">Europe</option><option value="us" disabled>North America</option>`,
  );
  const listbox = el.renderRoot.querySelector("hex-listbox")!;
  listbox.activate(1);
  expect(listbox.selectActive()).toBe(false);
  expect(el.value).toBe("");
});

test("options added after mount are picked up", async () => {
  const el = await select(`<option value="eu">Europe</option>`);
  expect(el.renderRoot.querySelectorAll("hex-option")).toHaveLength(1);

  el.insertAdjacentHTML("beforeend", `<option value="us">North America</option>`);
  await tick(20);
  await el.updateComplete;

  expect(el.renderRoot.querySelectorAll("hex-option")).toHaveLength(2);
});

test("a plain option carries its value, text and disabled state", async () => {
  const el = await select(`<option value="wolf" disabled>Grey wolf</option>`);
  const option = el.renderRoot.querySelector("hex-option")!;

  expect(option.getAttribute("value")).toBe("wolf");
  expect(option.getAttribute("label")).toBe("Grey wolf");
  expect(option.hasAttribute("disabled")).toBe(true);
});

test("rich options are shown as themselves in place of plain options", async () => {
  const el = await select(
    `<hex-option value="wolf" label="Grey wolf"></hex-option><option value="fox">Fox</option>`,
  );
  trigger(el).click();
  await tick(20);

  const listbox = el.renderRoot.querySelector("hex-listbox")!;
  expect(listbox.options).toEqual([el.querySelector("hex-option")]);
  expect(el.querySelector("hex-option")!.getBoundingClientRect().height).toBeGreaterThan(0);
  expect(el.querySelector("option")!.getBoundingClientRect().height).toBe(0);
});

test("a rich option labels the field whether set by attribute or property", async () => {
  const fromAttributes = await select(`<hex-option value="wolf" label="Grey wolf"></hex-option>`, {
    value: "wolf",
  });
  const rich = document.createElement("hex-option") as HexOption;
  Object.assign(rich, { value: "wolf", label: "Grey wolf" });
  const fromProperties = await select("", { value: "wolf" });
  fromProperties.append(rich);
  await tick(20);
  await fromProperties.updateComplete;

  expect(shownValue(fromAttributes)).toBe("Grey wolf");
  expect(shownValue(fromProperties)).toBe("Grey wolf");
});

test("a rich option changed after mount is picked up", async () => {
  const el = await select(`<hex-option value="wolf" label="Grey wolf"></hex-option>`, {
    value: "wolf",
  });
  el.querySelector("hex-option")!.label = "Timber wolf";
  await tick(20);
  await el.updateComplete;

  expect(shownValue(el)).toBe("Timber wolf");
});

test("trailing content stays out of the label", async () => {
  const el = await select(
    `<hex-option value="wolf">Grey wolf<span slot="trailing">12 ms</span></hex-option>`,
    { value: "wolf" },
  );

  expect(shownValue(el)).toBe("Grey wolf");
});

test("clicking a rich option commits it", async () => {
  const el = await select(RICH);
  trigger(el).click();
  await tick(20);
  el.querySelectorAll("hex-option")[1]!.click();
  await tick(20);

  expect(el.value).toBe("us");
  expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
});

test("the select leaves the ids of rich options alone", async () => {
  const el = await select(RICH);
  key(el, "ArrowDown");
  await tick(20);

  const listbox = el.renderRoot.querySelector("hex-listbox")!;
  expect(listbox.activeOption).toBe(el.querySelector("hex-option"));
  expect(el.querySelector("hex-option")!.hasAttribute("id")).toBe(false);
});

test("the trigger points at the option it has highlighted", async () => {
  for (const inner of [REGIONS, RICH]) {
    const el = await select(inner);
    key(el, "ArrowDown");
    await tick(20);
    key(el, "ArrowDown");
    await tick(20);

    const listbox = el.renderRoot.querySelector("hex-listbox")!;
    expect(listbox.activeOption?.value).toBe("us");
    expect(trigger(el).ariaActiveDescendantElement).toBe(listbox.activeOption);
  }
});

test("the highlight pointer is dropped when the list closes", async () => {
  for (const inner of [REGIONS, RICH]) {
    const el = await select(inner);
    key(el, "ArrowDown");
    await tick(20);
    expect(trigger(el).ariaActiveDescendantElement).not.toBe(null);
    key(el, "Escape");
    await tick(20);

    expect(trigger(el).ariaActiveDescendantElement).toBe(null);
  }
});
