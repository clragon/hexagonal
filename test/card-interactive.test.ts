import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import "../src/index.js";
import type { HexCard } from "../src/components/hex-card.js";

const FOCUS_RING = "rgba(232, 196, 70, 0.45)";

const mounted: HTMLElement[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.cssText = "width: 400px; color: rgb(10, 20, 30)";
  host.innerHTML = markup;
  document.body.append(host);
  mounted.push(host);
  const card = host.querySelector("hex-card") as HexCard;
  await card.updateComplete;
  return { wrapper: host.firstElementChild as HTMLElement, card };
}

function settled(el: Element, pseudo?: string) {
  for (const animation of el.getAnimations({ subtree: true })) animation.finish();
  return getComputedStyle(el, pseudo);
}

test("keyboard focus on a link around an interactive card moves the ring onto the card, whatever shadow the card has", async () => {
  const { wrapper, card } = await mount(
    `<a href="#post"><hex-card interactive style="box-shadow: 0 1px 2px black">Post</hex-card></a>`,
  );

  await userEvent.tab();

  expect(settled(card, "::after").boxShadow).toContain(FOCUS_RING);
  expect(getComputedStyle(wrapper).outlineStyle).toBe("none");
});

test("a link around an interactive card drops the link underline and colour", async () => {
  const { wrapper } = await mount(`<a href="#post"><hex-card interactive>Post</hex-card></a>`);
  const style = getComputedStyle(wrapper);

  expect(style.textDecorationLine).toBe("none");
  expect(style.color).toBe("rgb(10, 20, 30)");
  expect(style.display).toBe("block");
});

test("a button around an interactive card fills the width without native chrome", async () => {
  const { wrapper } = await mount(
    `<button type="button"><hex-card interactive>Run</hex-card></button>`,
  );
  const style = getComputedStyle(wrapper);

  expect(wrapper.getBoundingClientRect().width).toBe(400);
  expect(style.paddingTop).toBe("0px");
  expect(style.borderTopWidth).toBe("0px");
  expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
});

test("hovering an interactive card tints it", async () => {
  const { card } = await mount(`<a href="#post"><hex-card interactive>Post</hex-card></a>`);

  await userEvent.hover(card);

  expect(settled(card, "::after").backgroundColor).toBe("rgba(180, 199, 217, 0.1)");
});

test("holding space on a button around an interactive card presses the card", async () => {
  const { card } = await mount(
    `<button type="button"><hex-card interactive>Run</hex-card></button>`,
  );

  await userEvent.tab();
  await userEvent.keyboard("{Space>}");
  const pressed = settled(card, "::after").backgroundColor;
  const top = getComputedStyle(card).top;
  await userEvent.keyboard("{/Space}");

  expect([pressed, top]).toEqual(["rgba(180, 199, 217, 0.16)", "1px"]);
});
