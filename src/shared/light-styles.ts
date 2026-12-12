const sheets = new Map<string, CSSStyleSheet>();

function constructed(id: string, cssText: string): CSSStyleSheet | undefined {
  if (typeof CSSStyleSheet === "undefined" || !("replaceSync" in CSSStyleSheet.prototype))
    return undefined;
  let sheet = sheets.get(id);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    sheets.set(id, sheet);
  }
  return sheet;
}

export function adoptLightStyles(root: Document | ShadowRoot, id: string, cssText: string): void {
  const sheet = constructed(id, cssText);
  if (sheet && "adoptedStyleSheets" in root) {
    if (!root.adoptedStyleSheets.includes(sheet)) {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    }
    return;
  }
  const doc = root instanceof Document ? root : root.ownerDocument;
  const host = root instanceof Document ? root.head : root;
  if (!doc || (root instanceof Document && doc.getElementById(id))) return;
  const style = doc.createElement("style");
  style.id = id;
  style.textContent = cssText;
  host.appendChild(style);
}

export function adoptLightStylesFor(el: Element, id: string, cssText: string): void {
  const root = el.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) adoptLightStyles(root, id, cssText);
}
