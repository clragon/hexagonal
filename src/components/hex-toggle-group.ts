import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HexFormElement } from "../shared/form-element.js";
import "./hex-toggle.js";
import type { HexToggle } from "./hex-toggle.js";

export type HexToggleGroupSize = "sm" | "md" | "lg";

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

const listConverter = {
  fromAttribute: (attr: string | null): string[] =>
    (attr ?? "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean),
};

@customElement("hex-toggle-group")
export class HexToggleGroup extends HexFormElement {
  static preflight = {
    base: {
      display: "inline-flex",
      verticalAlign: "middle",
      visibility: "hidden",
      minHeight: "34px",
    },
    variants: [
      { when: '[size="sm"]', style: { minHeight: "29px" } },
      { when: '[size="lg"]', style: { minHeight: "41px" } },
      { when: "[stretch]", style: { display: "flex", width: "100%" } },
    ],
  };

  static override styles = [
    HexFormElement.styles,
    css`
      :host {
        --_hex-control-line: var(--hex-control-line-md);
        display: inline-flex;
        vertical-align: middle;
      }
      :host([stretch]) {
        display: flex;
        width: 100%;
      }
      :host([size="sm"]) {
        --_hex-control-line: var(--hex-control-line-sm);
        --_hex-toggle-padding: 4px 8px;
        --_hex-toggle-fs: var(--hex-fs-xs);
      }
      :host([size="lg"]) {
        --_hex-control-line: var(--hex-control-line-lg);
        --_hex-toggle-padding: 8px 16px;
        --_hex-toggle-fs: 14px;
      }
      :host(:disabled) {
        opacity: 0.4;
        pointer-events: none;
      }
      .track {
        flex: 1 1 auto;
        display: flex;
        gap: 2px;
        padding: 2px;
        border: 1px solid var(--hex-border-strong);
        border-radius: var(--hex-radius-md);
        background: var(--hex-bg-sunken);
      }
      :host([stretch]) ::slotted(hex-toggle) {
        flex: 1 1 0;
        min-width: 0;
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: Boolean, reflect: true }) stretch = false;
  @property({ type: String, reflect: true }) size: HexToggleGroupSize = "md";
  @property({ type: String }) value = "";
  @property({ converter: listConverter }) values: string[] = [];

  constructor() {
    super();
    this.addEventListener("hex-toggle-select", this.onSelect as EventListener);
    this.addEventListener("hex-toggle-change", this.onToggleChange);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("click", this.onHostClick);
  }

  protected override control(): null {
    return null;
  }

  protected override formValue(): string | FormData | null {
    const picked = this.toggles()
      .filter((t) => this.isSelected(t))
      .map((t) => t.value);
    if (!this.multiple) return picked[0] ?? null;
    if (!this.name || picked.length === 0) return null;
    const data = new FormData();
    for (const value of picked) data.append(this.name, value);
    return data;
  }

  override focus(options?: FocusOptions) {
    this.tabStop()?.focus(options);
  }

  protected override resetValue(): void {
    this.value = "";
    this.values = [];
  }

  protected override syncValidity(custom?: string): void {
    const anchor = this.focusable()[0];
    if (custom) {
      this.internals.setValidity({ customError: true }, custom, anchor);
      return;
    }
    if (this.required && !this.toggles().some((t) => this.isSelected(t))) {
      this.internals.setValidity({ valueMissing: true }, "Select an option.", anchor);
      return;
    }
    this.internals.setValidity({});
  }

  override updated(changed: Map<string, unknown>) {
    const watched = ["value", "values", "multiple", "disabled", "formDisabled", "required", "name"];
    if (watched.some((key) => changed.has(key))) this.sync();
  }

  private toggles(): HexToggle[] {
    return Array.from(this.children).filter((el): el is HexToggle => el.localName === "hex-toggle");
  }

  private focusable(): HexToggle[] {
    if (this.isDisabled) return [];
    return this.toggles().filter((t) => !t.disabled);
  }

  private tabStop(): HexToggle | undefined {
    const focusable = this.focusable();
    return focusable.find((t) => this.isSelected(t)) ?? focusable[0];
  }

  private isSelected(toggle: HexToggle): boolean {
    return this.multiple ? this.values.includes(toggle.value) : toggle.value === this.value;
  }

  private sync() {
    this.setAttribute("role", this.multiple ? "group" : "radiogroup");
    if (this.isDisabled) this.setAttribute("aria-disabled", "true");
    else this.removeAttribute("aria-disabled");

    const focusable = this.focusable();
    const stop = this.tabStop();
    const [state, stale] = this.multiple
      ? ["aria-pressed", "aria-checked"]
      : ["aria-checked", "aria-pressed"];
    for (const toggle of this.toggles()) {
      const selected = this.isSelected(toggle);
      const reachable = focusable.includes(toggle);
      toggle.selected = selected;
      toggle.setAttribute("role", this.multiple ? "button" : "radio");
      toggle.setAttribute(state, String(selected));
      toggle.removeAttribute(stale);
      if (reachable) toggle.removeAttribute("aria-disabled");
      else toggle.setAttribute("aria-disabled", "true");
      toggle.tabIndex = reachable && (this.multiple || toggle === stop) ? 0 : -1;
    }
    this.commit();
  }

  private owns(target: EventTarget | null): target is HexToggle {
    return (
      target instanceof Element &&
      target.parentElement === this &&
      target.localName === "hex-toggle"
    );
  }

  private onHostClick = (e: Event) => {
    if (e.target === this) this.focus();
  };

  private onToggleChange = (e: Event) => {
    if (!this.owns(e.target)) return;
    e.stopPropagation();
    this.sync();
  };

  private onSelect = (e: CustomEvent<{ value: string }>) => {
    if (!this.owns(e.target)) return;
    e.stopPropagation();
    if (this.isDisabled) return;
    const picked = e.detail.value;
    if (this.multiple) {
      this.values = this.values.includes(picked)
        ? this.values.filter((v) => v !== picked)
        : [...this.values, picked];
      this.emit({ values: this.values });
      return;
    }
    if (picked === this.value) return;
    this.value = picked;
    this.emit({ value: picked });
  };

  private onKeydown = (e: KeyboardEvent) => {
    const toggle = e.target;
    if (!this.owns(toggle)) return;
    if (e.key === " " || (e.key === "Enter" && this.multiple)) {
      e.preventDefault();
      if (!e.repeat) toggle.click();
      return;
    }
    const step = STEPS[e.key];
    if (this.multiple || !step) return;
    const focusable = this.focusable();
    const from = focusable.indexOf(toggle);
    if (from < 0) return;
    e.preventDefault();
    const next = focusable[(from + step + focusable.length) % focusable.length];
    next?.focus();
    next?.click();
  };

  private emit(detail: { value: string } | { values: string[] }) {
    this.dispatchEvent(new CustomEvent("hex-change", { detail, bubbles: true, composed: true }));
  }

  override render() {
    return html`
      <div class="track" part="track">
        <slot @slotchange=${() => this.sync()}></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hex-toggle-group": HexToggleGroup;
  }
}
