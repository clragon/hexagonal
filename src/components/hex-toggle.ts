import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HexElement } from "../shared/base.js";

@customElement("hex-toggle")
export class HexToggle extends HexElement {
  static preflight = {
    base: { display: "inline-flex", visibility: "hidden" },
    variants: [],
  };

  static override styles = [
    HexElement.styles,
    css`
      :host {
        display: inline-flex;
        flex: 0 0 auto;
        border-radius: var(--hex-radius-sm);
        outline: none;
        cursor: pointer;
      }
      .base {
        flex: 1 1 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: var(--_hex-toggle-padding, 6px 12px);
        border-radius: inherit;
        font-size: var(--_hex-toggle-fs, var(--hex-fs-md));
        font-weight: var(--hex-font-weight-bold);
        line-height: var(--_hex-control-line, var(--hex-control-line-md));
        color: var(--hex-fg-2);
        white-space: nowrap;
        user-select: none;
        -webkit-user-select: none;
        transition:
          background var(--hex-dur-fast) var(--hex-ease),
          color var(--hex-dur-fast) var(--hex-ease),
          box-shadow var(--hex-dur-fast) var(--hex-ease);
      }
      :host(:hover) .base {
        background: var(--hex-bg-hover);
        color: var(--hex-fg-1);
      }
      :host([selected]) .base {
        background: var(--hex-color-primary);
        color: var(--hex-fg-on-primary);
      }
      :host([selected]:hover) .base {
        background: var(--hex-color-primary-light);
      }
      :host(:active) .base {
        background: var(--hex-bg-active);
      }
      :host([selected]:active) .base {
        background: var(--hex-color-primary-dark);
      }
      :host(:focus-visible) .base {
        box-shadow: var(--hex-shadow-focus);
      }
      :host([disabled]) {
        opacity: 0.4;
        cursor: not-allowed;
        pointer-events: none;
      }
    `,
  ];

  @property({ type: String, reflect: true }) value = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) selected = false;

  constructor() {
    super();
    this.addEventListener("click", this.onActivate);
  }

  override updated(changed: Map<string, unknown>) {
    if (changed.has("value") || changed.has("disabled")) {
      this.dispatchEvent(new Event("hex-toggle-change", { bubbles: true }));
    }
  }

  private onActivate = () => {
    if (this.disabled) return;
    this.dispatchEvent(
      new CustomEvent("hex-toggle-select", {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      }),
    );
  };

  override render() {
    return html`<span class="base" part="base"><slot></slot></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hex-toggle": HexToggle;
  }
}
