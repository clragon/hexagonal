import { expect, test } from "vitest";

async function frame(head: string, body: string) {
  const el = document.createElement("iframe");
  document.body.append(el);
  const doc = el.contentDocument as Document;
  doc.open();
  doc.write(`<!doctype html><html><head>${head}</head><body>${body}</body></html>`);
  doc.close();
  await Promise.all(
    [...doc.querySelectorAll("link")].map((link) =>
      link.sheet
        ? Promise.resolve()
        : new Promise((resolve) => link.addEventListener("load", resolve, { once: true })),
    ),
  );
  return { doc, remove: () => el.remove() };
}

const sheets = `<link rel="stylesheet" href="/dist/hexagonal-tokens.css"><link rel="stylesheet" href="/dist/hexagonal-text.css">`;

test("plain text elements take their size, spacing and colour from the tokens", async () => {
  const { doc, remove } = await frame(
    sheets,
    `<h1>a</h1><h2>a</h2><h3>a</h3><h4>a</h4><h5>a</h5><h6>a</h6><p>c</p><small>d</small>`,
  );
  const style = (tag: string) => getComputedStyle(doc.querySelector(tag) as Element);
  const tags = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "small"];

  expect(tags.map((tag) => style(tag).fontSize)).toEqual(["48px", "38px", "30px", "24px", "20px", "16px", "13px", "12px"]);
  expect(tags.slice(0, 7).map((tag) => style(tag).marginTop)).toEqual(Array(7).fill("0px"));
  expect(style("small").color).toBe("rgb(153, 153, 153)");
  remove();
});

test("inline code is set in mono on a sunken chip, and code inside pre drops the chip", async () => {
  const { doc, remove } = await frame(sheets, `<code id="inline">a</code><pre><code id="block">b</code></pre>`);
  const inline = getComputedStyle(doc.getElementById("inline") as Element);
  const block = getComputedStyle(doc.getElementById("block") as Element);

  expect(inline.fontFamily).toContain("Menlo");
  expect([inline.backgroundColor, inline.paddingLeft]).toEqual(["rgba(2, 15, 35, 0.2)", "4px"]);
  expect([block.backgroundColor, block.paddingLeft]).toEqual(["rgba(0, 0, 0, 0)", "0px"]);
  remove();
});

test("an earlier element rule overrides the text stylesheet", async () => {
  const { doc, remove } = await frame(`<style>h1 { font-size: 10px; margin: 7px }</style>${sheets}`, `<h1>a</h1>`);
  const style = getComputedStyle(doc.querySelector("h1") as Element);

  expect(style.fontSize).toBe("10px");
  expect(style.marginTop).toBe("7px");
  remove();
});
