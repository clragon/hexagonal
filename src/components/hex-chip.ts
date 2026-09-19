import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { HexElement } from "../shared/base.js";
import "./hex-icon.js";

export type HexChipColor = "secondary" | "success" | "warning" | "danger";

// Generic chip used for filters, selections, removable tokens. For tag-cloud
// category coloring, use <hex-tag> instead.

@customElement("hex-chip")
export class HexChip extends HexElement {
  static preflight = {
    base: {
      display: "inline-flex",
      verticalAlign: "middle",
      visibility: "hidden",
      minHeight: "24px",
    },
    variants: [],
  };

  static override styles = [
    HexElement.styles,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
        align-items: center;
        gap: 6px;
        font-size: var(--hex-fs-sm);
        padding: 5px 10px;
        border-radius: var(--hex-radius-sm);
        background: var(--hex-bg-hover);
        border: 1px solid var(--hex-bg-active);
        color: var(--hex-fg-1);
        line-height: 1;
        --_hex-chip-color: var(--hex-color-secondary);
        transition:
          background var(--hex-dur-fast) var(--hex-ease),
          color var(--hex-dur-fast) var(--hex-ease),
          border-color var(--hex-dur-fast) var(--hex-ease);
      }
      :host([color="success"]) {
        --_hex-chip-color: var(--hex-color-success);
      }
      :host([color="warning"]) {
        --_hex-chip-color: var(--hex-color-warning);
      }
      :host([color="danger"]) {
        --_hex-chip-color: var(--hex-color-danger);
      }
      :host([color]) {
        background: color-mix(in oklch, var(--_hex-chip-color) 14%, transparent);
        border-color: color-mix(in oklch, var(--_hex-chip-color) 40%, transparent);
        color: var(--_hex-chip-color);
      }
      :host([interactive]) {
        cursor: pointer;
      }
      :host([interactive]:hover) {
        background: var(--hex-bg-active);
      }
      :host([color][interactive]:hover) {
        background: color-mix(in oklch, var(--_hex-chip-color) 24%, transparent);
      }
      :host([active]) {
        background: rgba(232, 196, 70, 0.16);
        border-color: var(--hex-color-primary);
        color: var(--hex-color-primary);
      }
      :host([pill]) {
        border-radius: var(--hex-radius-pill);
      }
      .remove {
        appearance: none;
        display: inline-flex;
        align-items: center;
        align-self: stretch;
        margin: -6px -11px -6px -6px;
        padding: 0 11px 0 6px;
        border: 0;
        border-radius: inherit;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;
        opacity: 0.7;
        transition: opacity var(--hex-dur-fast) var(--hex-ease);
      }
      .remove:hover {
        opacity: 1;
      }
      .remove:focus-visible {
        outline: none;
        opacity: 1;
        box-shadow: var(--hex-shadow-focus);
      }
    `,
  ];

  @property({ type: String, reflect: true }) color?: HexChipColor;
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ type: Boolean, reflect: true }) pill = false;
  @property({ type: Boolean, reflect: true }) removable = false;
  @property({ type: Boolean, reflect: true }) interactive = false;

  @state() private label = "";

  private onLabelSlot = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    this.label = slot
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  };

  private onRemove = (e: Event) => {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent("hex-remove", { bubbles: true, composed: true }));
  };

  override render() {
    return html`
      <slot name="lead"></slot>
      <slot @slotchange=${this.onLabelSlot}></slot>
      <slot name="trailing"></slot>
      ${this.removable
        ? html`<button
            type="button"
            class="remove"
            part="remove"
            aria-label=${this.label ? `Remove ${this.label}` : "Remove"}
            @click=${this.onRemove}
          >
            <hex-icon name="close" size="11"></hex-icon>
          </button>`
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hex-chip": HexChip;
  }
}
