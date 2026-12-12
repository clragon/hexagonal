import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HexElement } from "../shared/base.js";
import { adoptLightStylesFor } from "../shared/light-styles.js";

const WRAPPER_STYLE_ID = "hex-card-wrapper-styles";

const wrapperCss = /* css */ `
:where(a:has(> hex-card[interactive]), button:has(> hex-card[interactive])) {
  display: block;
  color: inherit;
  text-decoration: none;
  outline: none;
  border-radius: var(--hex-radius-md);
}
:where(button:has(> hex-card[interactive])) {
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: inherit;
  cursor: pointer;
}
:where(:focus-visible > hex-card[interactive]) {
  --_hex-card-ring: var(--hex-shadow-focus);
}
:where(:active > hex-card[interactive]) {
  --_hex-card-tint: var(--hex-bg-active);
  top: 1px;
}
`;

// Standard card surface: navy fill, a masked hex-texture layer fading down, soft shadow.
// `dense` drops internal padding from 24 to 16 for data-heavy surfaces.
// `flat` removes the texture for nested card-on-card-on-card cases.

@customElement("hex-card")
export class HexCard extends HexElement {
  static preflight = {
    base: { display: "block", visibility: "hidden", minHeight: "48px", padding: "24px" },
    variants: [{ when: "[dense]", style: { padding: "16px" } }],
  };

  static override styles = [
    HexElement.styles,
    css`
      :host {
        display: block;
        position: relative;
        isolation: isolate;
        background-color: var(--hex-bg-card);
        border-radius: var(--hex-radius-md);
        box-shadow: var(--hex-shadow-card);
        color: var(--hex-fg-1);
        padding: var(--hex-space-5);
      }
      :host::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        border-radius: inherit;
        background-image: var(--hex-texture);
        background-repeat: repeat;
        -webkit-mask-image: var(--hex-texture-mask);
        mask-image: var(--hex-texture-mask);
      }
      :host([dense]) {
        padding: var(--hex-space-4);
      }
      :host([flat])::before {
        display: none;
      }
      :host([flat]) {
        background-color: var(--hex-bg-section);
        box-shadow: none;
      }
      :host([interactive]) {
        cursor: pointer;
        top: 0;
      }
      :host([interactive])::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        border-radius: inherit;
        background-color: var(--_hex-card-tint, transparent);
        box-shadow: var(--_hex-card-ring, none);
        transition:
          background-color var(--hex-dur-fast) var(--hex-ease),
          box-shadow var(--hex-dur-fast) var(--hex-ease);
      }
      :host([interactive]:hover) {
        --_hex-card-tint: var(--hex-bg-hover);
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) dense = false;
  @property({ type: Boolean, reflect: true }) flat = false;
  @property({ type: Boolean, reflect: true }) interactive = false;

  override connectedCallback(): void {
    super.connectedCallback();
    adoptLightStylesFor(this, WRAPPER_STYLE_ID, wrapperCss);
  }

  override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hex-card": HexCard;
  }
}
