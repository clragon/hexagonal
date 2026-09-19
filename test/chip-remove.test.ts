import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import "../src/index.js";
import type { HexChip } from "../src/components/hex-chip.js";

const mounted: HexChip[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

async function chip(label: string, attrs = "removable") {
  const el = document.createElement("hex-chip") as HexChip;
  el.innerHTML = label;
  for (const attr of attrs.split(" ").filter(Boolean)) el.setAttribute(attr, "");
  document.body.append(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

function removeButton(el: HexChip) {
  return el.shadowRoot?.querySelector("button.remove") as HTMLButtonElement;
}

test("the remove control is a button carrying the chip label in its name", async () => {
  const el = await chip("status:open");
  expect(removeButton(el).getAttribute("aria-label")).toBe("Remove status:open");
});

test("an empty chip still names its remove control", async () => {
  const el = await chip("");
  expect(removeButton(el).getAttribute("aria-label")).toBe("Remove");
});

test("trailing content sits between the label and the remove control", async () => {
  const el = await chip('canine<span slot="trailing">512</span>');
  const order = [...el.shadowRoot!.children].map((node) =>
    node instanceof HTMLSlotElement ? (node.name || "label") : node.className,
  );
  expect(order).toEqual(["lead", "label", "trailing", "remove"]);
  expect(removeButton(el).getBoundingClientRect().left).toBeCloseTo(
    el.querySelector("span")!.getBoundingClientRect().right,
    1,
  );
});

test("trailing content stays out of the remove control's name", async () => {
  const el = await chip('canine<span slot="trailing">512</span>');
  expect(removeButton(el).getAttribute("aria-label")).toBe("Remove canine");
});

test("the remove target clears the 24px minimum in both axes", async () => {
  const el = await chip("owner:ada");
  const rect = removeButton(el).getBoundingClientRect();
  expect(rect.height).toBeGreaterThanOrEqual(24);
  expect(rect.width).toBeGreaterThanOrEqual(24);
});

test("the remove target spans the full height of the chip", async () => {
  const el = await chip("owner:ada");
  expect(removeButton(el).getBoundingClientRect().height).toBe(
    el.getBoundingClientRect().height,
  );
});

test("keyboard activation removes, so the control is not pointer-only", async () => {
  const el = await chip("owner:ada");
  let removals = 0;
  el.addEventListener("hex-remove", () => removals++);
  removeButton(el).focus();
  expect(el.shadowRoot?.activeElement).toBe(removeButton(el));
  await userEvent.keyboard("{Enter}");
  expect(removals).toBe(1);
});

test("removing does not fire the chip's own click", async () => {
  const el = await chip("owner:ada", "removable interactive");
  let clicks = 0;
  el.addEventListener("click", () => clicks++);
  removeButton(el).click();
  expect(clicks).toBe(0);
});
