import { afterEach, expect, test } from "vitest";
import "../src/components/hex-toggle-group.js";
import type { HexToggleGroup } from "../src/components/hex-toggle-group.js";
import type { HexToggle } from "../src/components/hex-toggle.js";

const mounted: HexToggleGroup[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

async function group(attrs: string, ...toggles: string[]) {
  const host = document.createElement("div");
  host.innerHTML = `<hex-toggle-group ${attrs}>${toggles
    .map((t) => {
      const [value, flag] = t.split(":");
      return `<hex-toggle value="${value}"${flag === "disabled" ? " disabled" : ""}>${value}</hex-toggle>`;
    })
    .join("")}</hex-toggle-group>`;
  const el = host.firstElementChild as HexToggleGroup;
  document.body.append(el);
  mounted.push(el);
  await el.updateComplete;
  await Promise.all(items(el).map((t) => t.updateComplete));
  return el;
}

const items = (el: HexToggleGroup) => Array.from(el.querySelectorAll<HexToggle>("hex-toggle"));
const item = (el: HexToggleGroup, value: string) =>
  el.querySelector<HexToggle>(`hex-toggle[value="${value}"]`) as HexToggle;

function changes(el: HexToggleGroup) {
  const seen: unknown[] = [];
  el.addEventListener("hex-change", (e) => seen.push((e as CustomEvent).detail));
  return seen;
}

function press(target: HexToggle, key: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

test("picking a toggle moves the single selection to it", async () => {
  const el = await group('value="day"', "day", "week", "month");
  const seen = changes(el);

  item(el, "week").click();
  await el.updateComplete;

  expect(el.value).toBe("week");
  expect(items(el).map((t) => t.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
  expect(seen).toEqual([{ value: "week" }]);
});

test("picking the selected toggle keeps it selected", async () => {
  const el = await group('value="day"', "day", "week");
  const seen = changes(el);

  item(el, "day").click();
  await el.updateComplete;

  expect(el.value).toBe("day");
  expect(seen).toEqual([]);
});

test("multiple mode presses and releases toggles independently", async () => {
  const el = await group('multiple values="warn"', "info", "warn", "error");
  const seen = changes(el);

  item(el, "error").click();
  item(el, "warn").click();
  await el.updateComplete;

  expect(el.values).toEqual(["error"]);
  expect(items(el).map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
  expect(seen).toEqual([{ values: ["warn", "error"] }, { values: ["error"] }]);
});

test("only the selected toggle is a tab stop in single mode", async () => {
  const el = await group('value="week"', "day", "week", "month");
  expect(items(el).map((t) => t.tabIndex)).toEqual([-1, 0, -1]);
});

test("every enabled toggle is a tab stop in multiple mode", async () => {
  const el = await group("multiple", "info", "warn:disabled", "error");
  expect(items(el).map((t) => t.tabIndex)).toEqual([0, -1, 0]);
});

test("arrow keys select the next enabled toggle and wrap", async () => {
  const el = await group('value="day"', "day", "week:disabled", "month");

  press(item(el, "day"), "ArrowRight");
  await el.updateComplete;
  expect(el.value).toBe("month");
  expect(document.activeElement).toBe(item(el, "month"));

  press(item(el, "month"), "ArrowRight");
  await el.updateComplete;
  expect(el.value).toBe("day");

  press(item(el, "day"), "ArrowUp");
  await el.updateComplete;
  expect(el.value).toBe("month");
});

test("space presses a toggle and enter presses one only in multiple mode", async () => {
  const single = await group("", "day", "week");
  press(item(single, "week"), "Enter");
  await single.updateComplete;
  expect(single.value).toBe("");
  press(item(single, "week"), " ");
  await single.updateComplete;
  expect(single.value).toBe("week");

  const multiple = await group("multiple", "info", "warn");
  press(item(multiple, "info"), "Enter");
  press(item(multiple, "warn"), " ");
  await multiple.updateComplete;
  expect(multiple.values).toEqual(["info", "warn"]);
});

test("a disabled group ignores picks", async () => {
  const el = await group('value="day" disabled', "day", "week");

  item(el, "week").click();
  await el.updateComplete;

  expect(el.value).toBe("day");
});

test("disabling a toggle after render moves the tab stop off it and back", async () => {
  const el = await group('value="day"', "day", "week");
  const day = item(el, "day");

  day.disabled = true;
  await day.updateComplete;
  expect([day.tabIndex, day.getAttribute("aria-disabled"), item(el, "week").tabIndex]).toEqual([-1, "true", 0]);

  day.disabled = false;
  await day.updateComplete;
  expect([day.tabIndex, day.hasAttribute("aria-disabled"), item(el, "week").tabIndex]).toEqual([0, false, -1]);
});

test("renaming a toggle's value after render re-matches the selection", async () => {
  const el = await group('value="wk"', "day", "week");
  const week = item(el, "week");

  week.value = "wk";
  await week.updateComplete;

  expect(week.getAttribute("aria-checked")).toBe("true");
});

test("a toggle added after render joins the group", async () => {
  const el = await group('value="week"', "day");
  const week = document.createElement("hex-toggle") as HexToggle;
  week.value = "week";

  el.append(week);
  await new Promise((r) => setTimeout(r));

  expect([week.getAttribute("role"), week.getAttribute("aria-checked"), week.tabIndex]).toEqual(["radio", "true", 0]);
});

test("switching to multiple turns radios into pressed buttons", async () => {
  const el = await group('value="day" values="week"', "day", "week");

  el.multiple = true;
  await el.updateComplete;

  const day = item(el, "day");
  expect([el.getAttribute("role"), day.getAttribute("role"), day.hasAttribute("aria-checked")]).toEqual([
    "group",
    "button",
    false,
  ]);
  expect(items(el).map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
});

test("the values attribute lists values separated by commas", async () => {
  const el = await group('multiple values="warn, error"', "info", "warn", "error");
  expect(el.values).toEqual(["warn", "error"]);

  el.removeAttribute("values");
  await el.updateComplete;

  expect(el.values).toEqual([]);
  expect(items(el).map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "false", "false"]);
});

test("a nested group keeps its toggles to itself", async () => {
  const outer = await group('value="a"', "a");
  outer.insertAdjacentHTML(
    "beforeend",
    `<span><hex-toggle-group multiple><hex-toggle value="x">x</hex-toggle></hex-toggle-group></span>`,
  );
  const inner = outer.querySelector("span hex-toggle-group") as HexToggleGroup;
  await inner.updateComplete;
  const seen = changes(outer);

  const x = inner.querySelector("hex-toggle") as HexToggle;

  press(x, " ");
  outer.value = "x";
  await Promise.all([outer.updateComplete, inner.updateComplete]);

  expect(inner.values).toEqual(["x"]);
  expect(seen).toEqual([{ values: ["x"] }]);
  expect([x.getAttribute("role"), x.getAttribute("aria-pressed"), x.hasAttribute("aria-checked")]).toEqual([
    "button",
    "true",
    false,
  ]);
});

test("focusing the group focuses its tab stop", async () => {
  const el = await group('value="week"', "day", "week");

  el.focus();

  expect(document.activeElement).toBe(item(el, "week"));
});

test("holding space presses a toggle once", async () => {
  const el = await group("multiple", "info");
  const info = item(el, "info");

  press(info, " ");
  info.dispatchEvent(new KeyboardEvent("keydown", { key: " ", repeat: true, bubbles: true, cancelable: true }));
  await el.updateComplete;

  expect(el.values).toEqual(["info"]);
});

test("removing the selected toggle hands the tab stop to the first toggle", async () => {
  const el = await group('value="week"', "day", "week");

  item(el, "week").remove();
  await new Promise((r) => setTimeout(r));

  expect(item(el, "day").tabIndex).toBe(0);
});

test("clicking a label for the group focuses its tab stop", async () => {
  const el = await group('id="range" value="week"', "day", "week");
  const label = document.createElement("label");
  label.htmlFor = "range";
  label.textContent = "Range";
  document.body.append(label);

  label.click();
  label.remove();

  expect(document.activeElement).toBe(item(el, "week"));
});
