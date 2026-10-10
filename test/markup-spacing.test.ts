import { afterEach, expect, test } from "vitest";
import "../src/index.js";
import type { HexMarkup } from "../src/components/hex-markup.js";

const mounted: HTMLElement[] = [];

afterEach(() => {
  while (mounted.length) mounted.pop()?.remove();
});

async function mount(markup: string): Promise<HexMarkup> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  const el = host.firstElementChild as HexMarkup;
  document.body.append(host);
  mounted.push(host);
  await el.updateComplete;
  await el.querySelector("hex-quote")?.updateComplete;
  return el;
}

const rect = (el: Element) => el.getBoundingClientRect();

test("a quote keeps the same distance to what follows as a paragraph does", async () => {
  for (const dense of ["", " dense"]) {
    const el = await mount(
      `<hex-markup${dense}><p>one</p><p>two</p><hex-quote><p>quoted</p></hex-quote><p>three</p></hex-markup>`,
    );
    const [one, two, three] = el.querySelectorAll(":scope > p");
    const quote = el.querySelector("hex-quote")!;
    const paragraphGap = rect(two!).top - rect(one!).bottom;
    expect(paragraphGap).toBeGreaterThan(0);
    expect(rect(three!).top - rect(quote).bottom).toBe(paragraphGap);
  }
});

test("quoted content sits evenly inside the quote", async () => {
  for (const inner of ["<p>first</p><p>last</p>", "<h3>first</h3><p>last</p>"]) {
    const el = await mount(`<hex-markup><hex-quote>${inner}</hex-quote></hex-markup>`);
    const quote = el.querySelector("hex-quote")!;
    const first = quote.firstElementChild!;
    const last = quote.lastElementChild!;
    expect(rect(first).top - rect(quote).top).toBe(rect(quote).bottom - rect(last).bottom);
  }
});
