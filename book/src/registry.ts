import { iconPaths, type IconName } from "../../src/shared/icons.js";

const ICON_OPTIONS: string[] = ["", ...Object.keys(iconPaths)];

export type ControlKind = "select" | "boolean" | "text" | "number";

export type PreviewSurface = "page" | "card" | "empty";

export type ComponentGroup =
  | "Surfaces"
  | "Layout"
  | "Form"
  | "Overlay"
  | "Content"
  | "Tokens"
  | "User"
  | "Brand";

export const GROUP_ORDER: ComponentGroup[] = [
  "Surfaces",
  "Layout",
  "Form",
  "Overlay",
  "Content",
  "Tokens",
  "User",
  "Brand",
];

export interface PropSpec {
  name: string;
  kind: ControlKind;
  options?: string[];
  default?: string | number | boolean;
  description?: string;
}

export interface UsageExample {
  /** Guideline copy. Inline markdown supported (`code`, **bold**, *italic*, [link](url)). */
  text: string;
  /** Optional live demo markup rendered below the text. */
  demo?: string;
  surface?: PreviewSurface;
}

export interface ComponentEntry {
  tag: string;
  title: string;
  description: string;
  group: ComponentGroup;
  defaultSlot?: string;
  /** Optional named slot content for slots like alert's "actions" or section's "heading" */
  namedSlots?: Record<string, string>;
  /** Surface the playground should render on. Defaults to "card". */
  previewSurface?: PreviewSurface;
  /** Fixed height (in px) of the playground iframe. Defaults to 280. */
  previewHeight?: number;
  /**
   * Extra markup injected into the playground iframe but NOT shown in the
   * Markup snippet. Use for openers (a button that triggers a modal), wiring
   * scaffolding, or anything that's part of the demo but not the canonical
   * usage of the component itself.
   */
  previewExtras?: string;
  props: PropSpec[];
  /** When-to-use guidance. Each entry is a guideline + optional live demo. */
  usage?: UsageExample[];
}

export const DEFAULT_PREVIEW_HEIGHT = 180;

const userRoles = ["member", "privileged", "blocked", "former-staff", "staff", "janitor", "moderator", "admin"];
const tagCategories = ["artist", "contributor", "copyright", "character", "species", "general", "meta", "lore", "invalid"];

export const components: ComponentEntry[] = [
  {
    tag: "hex-page",
    title: "Page",
    group: "Surfaces",
    description:
      "Page surface. Wraps a route or app shell in the navy background and hexagon tile.",
    defaultSlot: `
      <div style="padding: 36px 24px; max-width: 460px; margin: 0 auto;">
        <hex-card style="text-align: center">
          <img src="../assets/logo.svg" width="200" alt="Hexagonal" />
          <p style="margin: 14px 0 0; opacity: 0.85; line-height: 1.5; font-size: 13px;">
            A design for a blue honeycomb world.
          </p>
        </hex-card>
      </div>`,
    previewSurface: "empty",
    previewHeight: 360,
    usage: [
      {
        text: "Wrap a whole view to set it on the navy background and its blue hexagons.",
      },
    ],
    props: [],
  },
  {
    tag: "hex-card",
    title: "Card",
    group: "Surfaces",
    previewHeight: 260,
    description:
      "Groups related content onto one raised surface, so a page reads as parts rather than one wall.",
    defaultSlot: `
      <h3 style="margin: 0 0 8px; font-size: 16px; font-weight: 700;">Cluster configuration</h3>
      <p style="margin: 0 0 12px; line-height: 1.55;">
        Cards group related content on a textured surface. The hex-texture watermark fades
        from dense at the top to clear at the bottom, giving a card its visual anchor
        without competing with the content.
      </p>
      <p style="margin: 0; line-height: 1.55; color: var(--hex-fg-2); font-size: 12px;">
        Region us-east-1 &middot; 12 nodes &middot; Version 2.14.0
      </p>`,
    previewSurface: "page",
    usage: [
      {
        text: "Group content that belongs together on one surface. A card is the default home for content, so reach for it before inventing a container.",
        demo: '<hex-card style="padding:14px;max-width:320px">Content on the standard surface.</hex-card>',
        surface: "page",
      },
      {
        text: "Use **dense** in lists and rows where full padding wastes vertical space, and **flat** when a card sits inside another card and a second shadow would muddy the stack.",
        demo: '<div style="display:flex;gap:10px"><hex-card dense style="padding:10px">Dense</hex-card><hex-card flat style="padding:10px">Flat</hex-card></div>',
        surface: "page",
      },
      {
        text: "Set **interactive** and wrap the card in a link when the whole card opens something, such as a user or a job run. The link keeps the navigation and the card shows hover, press and focus.",
        demo: '<a href="#card" style="max-width:320px"><hex-card interactive dense><strong>velvet_otter</strong><br>1,204 posts</hex-card></a>',
        surface: "page",
      },
    ],
    props: [
      { name: "dense", kind: "boolean", default: false, description: "Drops padding to 16px for dense data." },
      { name: "flat", kind: "boolean", default: false, description: "Removes texture and shadow for nested cards." },
      { name: "interactive", kind: "boolean", default: false, description: "Adds hover, press and focus states for a card inside a link." },
    ],
  },
  {
    tag: "hex-button",
    title: "Button",
    group: "Form",
    description:
      "Action element. Its variant and colour say how much weight the action carries.",
    defaultSlot: "Save changes",
    usage: [
      {
        text: "Use the **solid primary** button for the main action of a view: save, submit, continue, run. Reserve it for the action you want the user to take.",
        demo: '<hex-button>Save changes</hex-button>',
      },
      {
        text: "Use **raised** for actions that should feel physical, where the click is the point rather than a step in a form. The lip is the button's own dark shade, and the press consumes it, so the footprint stays the same.",
        demo:
          '<hex-button variant="raised">Save changes</hex-button> <hex-button variant="raised" color="secondary">Reload</hex-button> <hex-button variant="raised" color="danger" icon="trash">Delete</hex-button>',
      },
      {
        text: "Use **outline** for the cancel or alternative paired with a primary action. **Primary action goes on the right** so the visual flow ends on action, not on retreat.",
        demo:
          '<hex-button variant="outline" color="secondary">Cancel</hex-button> <hex-button>Save changes</hex-button>',
      },
      {
        text: "Use **ghost** for tertiary or in-line actions where a full button would be too loud, such as a toolbar or an alert footer.",
        demo:
          '<hex-button variant="ghost" color="secondary" icon="settings">Configure</hex-button> <hex-button variant="ghost" color="secondary" icon="refresh">Reload</hex-button>',
      },
      {
        text: "Use `color=\"danger\"` to indicate **destructive actions** the user can't easily undo: delete, remove, revoke, force-restart. Pair with a confirmation step, and keep the destructive action on the right.",
        demo:
          '<hex-button variant="ghost" color="secondary">Cancel</hex-button> <hex-button color="danger" icon="trash">Delete cluster</hex-button>',
      },
      {
        text: "Pass a custom glyph with `slot=\"icon\"` when the built-in set doesn't carry it. Wrap it in a `hex-icon` so it picks up the button's icon sizing.",
        demo: '<hex-button variant="outline" color="secondary" icon-only aria-label="More"><hex-icon slot="icon" size="14"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"5\" r=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/><circle cx=\"12\" cy=\"19\" r=\"1.6\"/></svg></hex-icon></hex-button> <hex-button variant="outline" color="secondary"><hex-icon slot="icon" size="14"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"5\" r=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/><circle cx=\"12\" cy=\"19\" r=\"1.6\"/></svg></hex-icon>More</hex-button>',
      },
      {
        text: "Give it an **href** where the action is navigation. It renders a real anchor, so middle-click, ctrl-click and Open in new tab behave as a reader expects of a link, which a click handler cannot reproduce. Setting `target=\"_blank\"` supplies `rel=\"noopener noreferrer\"`, and passing **rel** replaces that.",
        demo: '<div style="display:flex;gap:10px;align-items:center"><hex-button href="/posts/42">Open post</hex-button><hex-button href="https://e621.net" target="_blank" variant="outline" color="secondary">Open upstream</hex-button></div>',
      },
      {
        text: "Use **icon-only** for compact toolbars and action rails. Always pass `aria-label` so screen readers announce the action.",
        demo:
          '<hex-button icon-only icon="plus" aria-label="Add"></hex-button> <hex-button variant="outline" color="secondary" icon-only icon="refresh" aria-label="Reload"></hex-button> <hex-button variant="ghost" color="danger" icon-only icon="trash" aria-label="Delete"></hex-button>',
      },
    ],
    props: [
      {
        name: "variant",
        kind: "select",
        options: ["solid", "raised", "outline", "ghost"],
        default: "solid",
      },
      {
        name: "color",
        kind: "select",
        options: ["primary", "secondary", "danger"],
        default: "primary",
      },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "icon", kind: "select", options: ICON_OPTIONS, default: "" },
      { name: "icon-only", kind: "boolean", default: false },
      { name: "href", kind: "text", default: "" },
      { name: "target", kind: "text", default: "" },
      { name: "rel", kind: "text", default: "" },
      { name: "disabled", kind: "boolean", default: false },
      { name: "full", kind: "boolean", default: false, description: "Stretches to full container width." },
    ],
  },
  {
    tag: "hex-input",
    title: "Input",
    group: "Form",
    previewHeight: 220,
    description: "Single-line field for a value the reader types freely.",
    usage: [
      {
        text: "To join a field to a button, square off the edges where they meet with `::part`. The focus ring still wraps the field correctly, so this needs no wrapper element:\n\n`hex-input::part(control) { border-top-right-radius: 0; border-bottom-right-radius: 0 }`\n\n`hex-button::part(base) { border-top-left-radius: 0; border-bottom-left-radius: 0 }`",
        demo: '<div style="display:flex;align-items:stretch;width:300px"><style>.ig hex-input::part(control){border-top-right-radius:0;border-bottom-right-radius:0}.ig hex-button::part(base){border-top-left-radius:0;border-bottom-left-radius:0}</style><span class="ig" style="display:flex;width:100%"><hex-input value="wolf" style="flex:1"></hex-input><hex-button>Search</hex-button></span></div>',
      },
      {
        text: "Always give it a **label**. A placeholder is not a label: it disappears the moment someone types, which is exactly when they need to check what the field wanted.",
        demo: '<div style="width:280px"><hex-input label="Cluster name" placeholder="production-1"></hex-input></div>',
      },
      {
        text: "Use **hint** for guidance that is always true, and **error** for what went wrong this time. Setting `error` marks the field invalid and announces the message.",
        demo: '<div style="width:280px;display:flex;flex-direction:column;gap:10px"><hex-input label="Name" hint="Lowercase, no spaces"></hex-input><hex-input label="Name" value="Bad Name" error="Lowercase letters only"></hex-input></div>',
      },
      {
        text: "Put the range in **min** and **max**, and the granularity in **step**. The bounds apply whether or not the hint gets read.",
        demo: '<div style="width:280px"><hex-input type="number" label="Score" min="0" max="10" step="0.5" value="7.5" hint="0 to 10, in halves"></hex-input></div>',
      },
      {
        text: "Use **readonly** where the value matters to the reader but is not theirs to change, such as a generated key. Use **disabled** where the value is beside the point until something else changes, because a disabled field leaves the form and the tab order with it.",
        demo: '<div style="width:280px"><hex-input label="API key" readonly value="hx_live_8f2b01c4d9"></hex-input></div>',
      },
      {
        text: "Set **autocomplete** so a password manager fills the right value. `new-password` suppresses the existing password on a signup field, and `one-time-code` fills from a code the device already holds.",
        demo: '<div style="width:280px;display:flex;flex-direction:column;gap:10px"><hex-input type="password" label="New password" autocomplete="new-password"></hex-input><hex-input label="Verification code" autocomplete="one-time-code"></hex-input></div>',
      },
    ],
    props: [
      { name: "label", kind: "text", default: "Cluster name" },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "placeholder", kind: "text", default: "prod-east-1" },
      { name: "value", kind: "text", default: "" },
      { name: "hint", kind: "text", default: "Lowercase, dashes ok." },
      { name: "error", kind: "text", default: "" },
      { name: "icon", kind: "select", options: ICON_OPTIONS, default: "" },
      {
        name: "type",
        kind: "select",
        options: ["text", "email", "password", "number", "search", "url"],
        default: "text",
      },
      { name: "min", kind: "text", default: "" },
      { name: "max", kind: "text", default: "" },
      { name: "step", kind: "text", default: "" },
      { name: "autocomplete", kind: "text", default: "" },
      { name: "readonly", kind: "boolean", default: false },
      { name: "required", kind: "boolean", default: false },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-textarea",
    title: "Textarea",
    group: "Form",
    previewHeight: 320,
    description: "Multi-line field for text that runs past a single line.",
    usage: [
      {
        text: "A textarea **keeps the height it is given**. An autogrowing field pushes the content below it down as lines are added, which is a layout shift the reader causes by typing. Give it the room it needs and let people drag it.",
        demo: '<div style="width:340px"><hex-textarea label="Reason" hint="Visible to the user" rows="4"></hex-textarea></div>',
      },
      {
        text: "Add **counter** with a `maxlength` where the limit is real. The count turns danger-coloured past the limit, and it is announced politely rather than on every keystroke.",
        demo: '<div style="width:340px"><hex-textarea label="Bio" counter maxlength="80" rows="3" value="Contributor since 2019."></hex-textarea></div>',
      },
      {
        text: "It participates in forms like a native control, submitting under its `name` and honouring `required`. An external `label` pairs with it through `for`.",
        demo: '<div style="width:340px"><hex-textarea label="Notes" required error="This field is required" rows="3"></hex-textarea></div>',
      },
      {
        text: "It carries the same chrome as the other fields, so **size**, an **icon** and the prefix and suffix slots all work here. Affixes align with the first line rather than the middle of the box.",
        demo: '<div style="width:340px"><hex-textarea size="sm" label="Reason" icon="settings" rows="3" hint="Kept on the record"></hex-textarea></div>',
      },
      {
        text: "Set **minlength** where a one-word answer is unusable, such as a ban reason another moderator has to act on. State the minimum in the **hint** as well, because the browser only mentions it after a failed submit.",
        demo: '<div style="width:340px"><hex-textarea label="Ban reason" minlength="20" rows="3" hint="At least 20 characters" value="spam"></hex-textarea></div>',
      },
    ],
    props: [
      { name: "label", kind: "text", default: "" },
      { name: "value", kind: "text", default: "" },
      { name: "placeholder", kind: "text", default: "" },
      { name: "hint", kind: "text", default: "" },
      { name: "error", kind: "text", default: "" },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "icon", kind: "select", options: ICON_OPTIONS, default: "" },
      { name: "rows", kind: "number", default: 6 },
      { name: "minlength", kind: "number", default: "" },
      { name: "maxlength", kind: "number", default: "" },
      { name: "counter", kind: "boolean", default: false },
      { name: "required", kind: "boolean", default: false },
      { name: "readonly", kind: "boolean", default: false },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-checkbox",
    title: "Checkbox",
    group: "Form",
    description: "Boolean choice that takes effect when the form around it is submitted.",
    defaultSlot: "Enable autoscaling",
    usage: [
      {
        text: "Use a checkbox for an option that stands alone, where the alternative is simply not choosing it. For a setting that applies the moment it is flipped, reach for **switch**.",
        demo: '<hex-checkbox checked>Include archived</hex-checkbox>',
      },
      {
        text: "Write the label as the **positive** outcome. A negative label makes the unchecked state a double negative, which nobody parses correctly under time pressure.",
        demo: '<div style="display:flex;flex-direction:column;gap:8px"><hex-checkbox>Send notifications</hex-checkbox><hex-checkbox disabled>Unavailable option</hex-checkbox></div>',
      },
    ],
    props: [
      { name: "checked", kind: "boolean", default: false },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-select",
    title: "Select",
    group: "Form",
    previewHeight: 360,
    description:
      "Picker for one value out of a known set.",
    defaultSlot: `
      <option value="us-east-1">US East (Virginia)</option>
      <option value="us-west-2">US West (Oregon)</option>
      <option value="eu-west-1">EU West (Ireland)</option>
      <option value="ap-southeast-1">Asia Pacific (Singapore)</option>`,
    usage: [
      {
        text: "Use a select once the options outgrow a radio group, roughly past five. Below that, showing every option at once costs less effort than opening a list.",
        demo: '<div style="width:260px"><hex-select label="Region"><option value="eu">Europe</option><option value="us">North America</option><option value="ap">Asia Pacific</option></hex-select></div>',
      },
      {
        text: "Give it a **placeholder** only when choosing nothing is valid. If a value is always required, preselect a sensible default rather than making people open the list to find one.",
        demo: '<div style="width:260px"><hex-select label="Owner" placeholder="Unassigned"><option>brass_corvid</option><option>moss_lynx</option></hex-select></div>',
      },
      {
        text: "Swap `<option>` for `<hex-option>` when a row needs a figure or a badge on the right. Slot it as **trailing**, and set `--hex-option-color` where the label should carry a colour of its own.",
        demo: '<div style="width:280px"><hex-select label="Region" placeholder="Pick a region"><hex-option value="eu" label="Europe"><span slot="trailing">12 ms</span></hex-option><hex-option value="us" label="North America"><span slot="trailing">78 ms</span></hex-option></hex-select></div>',
      },
      {
        text: "Both this and `hex-autocomplete` are built on `hex-listbox`, which owns highlight state, wrap-around movement, typeahead and click-to-select. It is exported for building a new combobox-like control. Focus stays on the field rather than the list, and `aria-activedescendant` points at the highlighted option, so it needs a field driving it.",
      },
    ],
    props: [
      { name: "label", kind: "text", default: "Region" },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "value", kind: "text", default: "" },
      { name: "placeholder", kind: "text", default: "Choose a region" },
      { name: "hint", kind: "text", default: "Pick the closest data center." },
      { name: "error", kind: "text", default: "" },
      { name: "icon", kind: "select", options: ICON_OPTIONS, default: "" },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-autocomplete",
    title: "Autocomplete",
    group: "Form",
    previewHeight: 320,
    description:
      "Text field that suggests values as you type. Use it when the valid answers are too many to list, such as tags or users.",
    usage: [
      {
        text: "Suggestions come from **source** for a fixed list, or from a **provider** for anything that must be looked up, such as a server. A provider defines what counts as a match and may be async. Debouncing, responses that arrive out of order, keyboard navigation and screen-reader wiring are already covered.",
      },
      {
        text: "A provider may also define what gets written into the field when a suggestion is picked, and how a row is rendered. This matters for a field holding several values at once, such as a tag search, where picking a suggestion should replace only the word under the cursor rather than the whole box.",
      },
      {
        text: "With a fixed **source**, matching is a case-insensitive substring and the matched run is underlined so people can see why a row is there.",
        demo: '<div style="width:280px"><hex-autocomplete label="Species" placeholder="Start typing" source="canine, feline, equine, avian, reptile, cervine"></hex-autocomplete></div>',
      },
      {
        text: "Set **min-length** when results cost a network round trip, so a single character does not fan out. Wildcards (`*`) do not count toward the threshold.",
        demo: '<div style="width:280px"><hex-autocomplete label="Tag" min-length="3" hint="Three characters minimum" source="character, copyright, conditional_dnp, contributor"></hex-autocomplete></div>',
      },
      {
        text: "Give **empty** a string to keep the panel open with a no-matches message. Leave it unset and the panel simply closes, which suits fields where an unmatched value is still valid.",
        demo: '<div style="width:280px"><hex-autocomplete label="Artist" empty="No artists found" source="ada, grace, alan"></hex-autocomplete></div>',
      },
      {
        text: "Hold <kbd>Ctrl</kbd> while picking with click, <kbd>Enter</kbd>, or <kbd>Tab</kbd> to insert and keep the list open. Pair it with a provider whose `insert` splices one word so people can complete several terms in one field without reopening.",
      },
    ],
    props: [
      { name: "label", kind: "text", default: "Tag" },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "value", kind: "text", default: "" },
      { name: "placeholder", kind: "text", default: "Start typing" },
      {
        name: "source",
        kind: "text",
        default: "canine, feline, equine, avian, reptile, cervine, bovine",
      },
      { name: "empty", kind: "text", default: "No matches" },
      { name: "hint", kind: "text", default: "" },
      { name: "error", kind: "text", default: "" },
      { name: "icon", kind: "select", options: ICON_OPTIONS, default: "" },
      { name: "min-length", kind: "number", default: 1 },
      { name: "max-results", kind: "number", default: 15 },
      { name: "delay", kind: "number", default: 225 },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-switch",
    title: "Switch",
    group: "Form",
    description:
      "Toggle for a setting that takes effect the moment it is flipped. Use it where the on and off states are the point, rather than something applied on save.",
    defaultSlot: "Enable telemetry",
    usage: [
      {
        text: "Use a switch for a setting that **takes effect immediately**. If the change only applies once a form is submitted, use a checkbox, because a switch promises the change already happened.",
        demo: '<hex-switch checked>Safe mode</hex-switch>',
      },
      {
        text: "Label the thing being switched, not the action. Safe mode reads correctly in both states, where Enable safe mode reads as a button and goes wrong once it is already on.",
        demo: '<div style="display:flex;flex-direction:column;gap:8px"><hex-switch>Compact rows</hex-switch><hex-switch checked disabled>Locked by policy</hex-switch></div>',
      },
      {
        text: "Reserve **required** for a consent the reader gives once, such as accepting terms. A switch reports a change that already took effect, so holding a form on one that is off conflicts with that meaning.",
        demo: '<hex-switch required name="tos">I accept the terms</hex-switch>',
      },
    ],
    props: [
      { name: "checked", kind: "boolean", default: true },
      { name: "required", kind: "boolean", default: false },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-radio-group",
    title: "Radio group",
    group: "Form",
    previewHeight: 240,
    description:
      "A set of radios where exactly one can be chosen. Use it below roughly five options, where showing every choice at once costs less than opening a list.",
    defaultSlot: `
      <hex-radio value="public">Public client</hex-radio>
      <hex-radio value="confidential">Confidential client</hex-radio>
      <hex-radio value="internal" disabled>Internal (disabled)</hex-radio>`,
    usage: [
      {
        text: "Use a radio group when the options are few and worth comparing side by side. Every option stays visible without a click.",
        demo: '<hex-radio-group label="Visibility" name="vis" value="team"><hex-radio value="private">Private</hex-radio><hex-radio value="team">Team</hex-radio><hex-radio value="public">Public</hex-radio></hex-radio-group>',
      },
      {
        text: "Use horizontal direction only for two or three short labels. Beyond that the eye loses the association between a label and its control.",
        demo: '<hex-radio-group label="Sort" name="sort" value="new" direction="horizontal"><hex-radio value="new">Newest</hex-radio><hex-radio value="old">Oldest</hex-radio></hex-radio-group>',
      },
      {
        text: "Set **required** on the group. A selection anywhere in it satisfies the requirement.",
        demo: '<hex-radio-group label="Rating" name="rating" required><hex-radio value="s">Safe</hex-radio><hex-radio value="q">Questionable</hex-radio><hex-radio value="e">Explicit</hex-radio></hex-radio-group>',
      },
    ],
    props: [
      { name: "label", kind: "text", default: "Client type" },
      { name: "name", kind: "text", default: "client-type" },
      { name: "value", kind: "text", default: "public" },
      { name: "required", kind: "boolean", default: false },
      {
        name: "direction",
        kind: "select",
        options: ["vertical", "horizontal"],
        default: "vertical",
      },
    ],
  },
  {
    tag: "hex-toggle-group",
    title: "Toggle group",
    group: "Form",
    previewHeight: 140,
    description:
      "A row of segments for switching between a few views of the same content. One segment is chosen at a time, or any number with multiple.",
    defaultSlot: `
      <hex-toggle value="day">Day</hex-toggle>
      <hex-toggle value="week">Week</hex-toggle>
      <hex-toggle value="month">Month</hex-toggle>`,
    usage: [
      {
        text: "Use a toggle group to switch what a view shows, such as the range of a chart. The choice applies on press, so a form choice that waits for submit belongs in a radio group.",
        demo: '<hex-toggle-group aria-label="Range" value="week"><hex-toggle value="day">Day</hex-toggle><hex-toggle value="week">Week</hex-toggle><hex-toggle value="month">Month</hex-toggle></hex-toggle-group>',
      },
      {
        text: "Set **multiple** to let any number of segments be pressed, such as filters that each show one kind of entry. The group then reports `values` in place of `value`.",
        demo: `<hex-toggle-group aria-label="Levels" multiple values="warn,error"><hex-toggle value="info"><hex-icon name="info-circle"></hex-icon>Info</hex-toggle><hex-toggle value="warn"><hex-icon name="alert-triangle"></hex-icon>Warn</hex-toggle><hex-toggle value="error"><hex-icon name="alert-circle"></hex-icon>Error</hex-toggle></hex-toggle-group>`,
      },
      {
        text: "Set **stretch** to fill the width of the container, with the segments sharing it evenly.",
        demo: '<hex-toggle-group aria-label="Range" value="day" stretch><hex-toggle value="day">Day</hex-toggle><hex-toggle value="week">Week</hex-toggle><hex-toggle value="month">Month</hex-toggle></hex-toggle-group>',
      },
    ],
    props: [
      { name: "value", kind: "text", default: "week" },
      { name: "multiple", kind: "boolean", default: false },
      { name: "stretch", kind: "boolean", default: false },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "required", kind: "boolean", default: false },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-icon",
    title: "Icon",
    group: "Brand",
    previewHeight: 120,
    description: "Inline stroke icon, drawn from a set that can be extended at runtime.",
    usage: [
      {
        text: "Set `name` to one of the built-in icons. The full set is exported as `iconPaths`.",
        demo: '<hex-icon name="settings" size="24"></hex-icon> <hex-icon name="bell" size="24"></hex-icon> <hex-icon name="trash" size="24"></hex-icon>',
      },
      {
        text: "Leave `name` unset and **slot your own SVG** for any glyph the set doesn't carry. The slotted icon is sized to `size`, so it lines up with the built-ins.",
        demo: '<hex-icon size="24"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"5\" r=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/><circle cx=\"12\" cy=\"19\" r=\"1.6\"/></svg></hex-icon> <hex-icon name="settings" size="24"></hex-icon>',
      },
    ],
    props: [
      { name: "name", kind: "select", options: Object.keys(iconPaths) as IconName[], default: "settings" },
      { name: "size", kind: "number", default: 16 },
      { name: "stroke-width", kind: "number", default: 1.6 },
    ],
  },
  {
    tag: "hex-chexagon",
    title: "Chexagon",
    group: "Brand",
    previewHeight: 120,
    description: "Verification badge, shown beside a name that has been verified.",
    usage: [
      {
        text: "Use it beside a name or a tag that has been verified, never as decoration. The badge means a claim was checked, so it stops meaning anything if it appears without one.",
        demo: '<span style="display:inline-flex;align-items:center;gap:6px">rowan <hex-chexagon></hex-chexagon></span>',
      },
    ],
    props: [
      { name: "size", kind: "number", default: 18 },
    ],
  },
  {
    tag: "hex-chip",
    title: "Chip",
    group: "Tokens",
    previewHeight: 120,
    description: "Generic inline chip for filter tokens, removable selections, and state labels.",
    defaultSlot: "filter: errors",
    usage: [
      {
        text: "Use a chip for a filter or a selection the reader can act on. Use **tag** instead for category-coloured metadata such as an artist or a species.",
        demo: '<div style="display:flex;gap:6px"><hex-chip interactive>All</hex-chip><hex-chip interactive active>Pending</hex-chip><hex-chip interactive>Approved</hex-chip></div>',
      },
      {
        text: "Add **removable** when the chip represents something the reader added and can take back, such as an applied filter.",
        demo: '<div style="display:flex;gap:6px"><hex-chip removable pill>status:open</hex-chip><hex-chip removable pill>owner:ada</hex-chip></div>',
      },
      {
        text: "Set **color** where the state carries a verdict: **success** for a settled outcome, **warning** for something still in flight, **danger** for a failure. A state that carries no verdict, such as a draft, reads better uncoloured.",
        demo: '<div style="display:flex;gap:6px;flex-wrap:wrap"><hex-chip pill color="success">Approved</hex-chip><hex-chip pill color="warning">Pending</hex-chip><hex-chip pill color="danger">Deleted</hex-chip><hex-chip pill>Draft</hex-chip></div>',
      },
      {
        text: "Put an icon, an avatar or a status dot in the **lead** slot. A dot drawn with `currentColor` picks up the chip's tint.",
        demo: '<div style="display:flex;gap:6px;flex-wrap:wrap"><hex-chip pill color="success"><span slot="lead" style="width:6px;height:6px;border-radius:999px;background:currentColor"></span>Live</hex-chip><hex-chip pill><hex-icon slot="lead" name="clock" size="12"></hex-icon>2 days left</hex-chip><hex-chip pill color="danger"><hex-icon slot="lead" name="lock" size="12"></hex-icon>Locked</hex-chip></div>',
      },
      {
        text: "Put a count, a badge or a shortcut in the **trailing** slot. It sits between the label and the remove button, which stays at the edge.",
        demo: '<div style="display:flex;gap:6px;flex-wrap:wrap"><hex-chip pill>rowan<span slot="trailing" style="color:var(--hex-fg-2)">128</span></hex-chip><hex-chip pill removable>canine<span slot="trailing" style="color:var(--hex-fg-2)">512</span></hex-chip></div>',
      },
    ],
    props: [
      {
        name: "color",
        kind: "select",
        options: ["", "secondary", "success", "warning", "danger"],
        default: "",
        description: "Tints background, border and text for a chip that reports state.",
      },
      { name: "active", kind: "boolean", default: false },
      { name: "pill", kind: "boolean", default: false, description: "Switch to fully rounded shape." },
      { name: "removable", kind: "boolean", default: false },
      { name: "interactive", kind: "boolean", default: false, description: "Adds hover affordance." },
    ],
  },
  {
    tag: "hex-tag",
    title: "Tag",
    group: "Tokens",
    previewHeight: 120,
    description:
      "Category-tinted tag. The chip variant flows like words in a wrap. The row variant stacks into a sidebar list with a count and controls.",
    defaultSlot: "rowan",
    usage: [
      {
        text: "Tags are **read, not pressed**. The colour is the meaning, so it comes from the category rather than from anything about importance or state.",
        demo: '<div style="display:flex;gap:6px;flex-wrap:wrap"><hex-tag category="artist">rowan</hex-tag><hex-tag category="character">vale</hex-tag><hex-tag category="species">canine</hex-tag><hex-tag category="copyright">series</hex-tag></div>',
      },
      {
        text: "Keep the category truthful. A reader who knows the palette reads gold as artist and magenta as copyright, so mislabelling costs more than leaving a tag uncoloured would.",
        demo: '<div style="display:flex;gap:6px;flex-wrap:wrap"><hex-tag category="general">outdoors</hex-tag><hex-tag category="meta">hi_res</hex-tag><hex-tag category="lore">canon</hex-tag><hex-tag category="invalid">bad_tag</hex-tag><hex-tag category="contributor">helper</hex-tag></div>',
      },
      {
        text: "Switch to **row** for a vertical list. The chip border becomes a coloured leading edge, which reads down a column where a full outline would fight the stack. Width follows the content, so the ragged right edge stays readable.",
        demo: '<div style="display:flex;flex-direction:column;gap:4px;width:220px"><hex-tag variant="row" category="artist" count="128">rowan</hex-tag><hex-tag variant="row" category="character" count="1200">vale</hex-tag><hex-tag variant="row" category="species" count="512000">canine</hex-tag></div>',
      },
      {
        text: "A **count** is formatted compactly, so a column of tags stays aligned whether a tag has been used twice or two million times.",
        demo: '<div style="display:flex;flex-direction:column;gap:4px;width:220px"><hex-tag variant="row" category="general" count="2">rare_tag</hex-tag><hex-tag variant="row" category="general" count="2100000">solo</hex-tag></div>',
      },
      {
        text: "Put per-tag controls in the **lead** and **actions** slots. Searching, excluding and blacklisting are decisions for the surrounding application, so the tag supplies the segments and the colour rather than the behaviour. Dividers appear only where a slot is filled.",
        demo: '<div style="display:flex;flex-direction:column;gap:4px;width:250px"><hex-tag variant="row" category="species" count="512000"><span slot="lead" style="display:flex"><a href="#" style="padding:0 5px;color:inherit;opacity:.7;text-decoration:none">?</a><a href="#" style="padding:0 5px;color:inherit;opacity:.7;text-decoration:none">+</a><a href="#" style="padding:0 5px;color:inherit;opacity:.7;text-decoration:none">&ndash;</a></span>canine</hex-tag><hex-tag variant="row" category="artist" count="128">no controls</hex-tag></div>',
      },
    ],
    props: [
      {
        name: "category",
        kind: "select",
        options: tagCategories,
        default: "artist",
      },
      { name: "variant", kind: "select", options: ["chip", "row"], default: "chip" },
      { name: "count", kind: "number", default: "" },
    ],
  },
  {
    tag: "hex-divider",
    title: "Divider",
    group: "Layout",
    previewHeight: 160,
    description: "Rule separating content. Horizontal or vertical, optionally labelled.",
    usage: [
      {
        text: "Use a plain divider to separate sections of related content. Prefer spacing alone when the grouping is already obvious.",
        demo: '<div style="width:320px"><hex-divider></hex-divider></div>',
      },
      {
        text: "Use **subtle** inside an already-bordered surface such as a card, where a full-strength rule would compete with the container edge.",
        demo: '<div style="width:320px"><hex-divider subtle></hex-divider></div>',
      },
      {
        text: "Slot text to **label** the break. Useful for separating a primary path from a fallback, such as a login form and its alternatives.",
        demo: '<div style="width:320px"><hex-divider>or</hex-divider></div>',
      },
      {
        text: "Use `orientation=\"vertical\"` between inline items in a toolbar or action row.",
        demo: '<div style="display:flex;align-items:center;gap:12px;height:32px"><hex-button variant="ghost" color="secondary" icon="eye">View</hex-button><hex-divider orientation="vertical"></hex-divider><hex-button variant="ghost" color="secondary" icon="trash">Delete</hex-button></div>',
      },
    ],
    props: [
      { name: "orientation", kind: "select", options: ["horizontal", "vertical"], default: "horizontal" },
      { name: "subtle", kind: "boolean", default: false },
      { name: "inset", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-skeleton",
    title: "Skeleton",
    group: "Layout",
    previewHeight: 200,
    description: "Placeholder that reserves the exact box its content will occupy.",
    defaultSlot: "Kesha Rosalind Aldritch has been a contributor since 2019.",
    usage: [
      {
        text: "**Slot the text you are waiting for.** The skeleton renders it transparent over a shaded background, so it occupies the exact box, wraps at the same points, and the last line is short because the sentence is. Nothing moves when the real content arrives.",
        demo: '<div style="width:320px"><hex-skeleton>Kesha Rosalind Aldritch has been a contributor since 2019.</hex-skeleton></div>',
      },
      {
        text: "Slot nothing and you get abstract bars instead. Use these only when the content is unknown, such as a list whose length has not arrived yet, and remember `lines` is a guess where slotted text is a measurement.",
        demo: '<div style="width:320px"><hex-skeleton lines="3"></hex-skeleton></div>',
      },
      {
        text: "Use `aspect` for media, so the box is reserved before the image loads.",
        demo: '<div style="width:220px"><hex-skeleton shape="block" aspect="16/9"></hex-skeleton></div>',
      },
      {
        text: "Match the shape of what is loading: **circle** for avatars, **pill** for chips and tags.",
        demo: '<div style="display:flex;gap:10px;align-items:center"><hex-skeleton shape="circle" width="36px" height="36px"></hex-skeleton><hex-skeleton shape="pill" width="90px" height="20px"></hex-skeleton></div>',
      },
    ],
    props: [
      { name: "shape", kind: "select", options: ["text", "block", "circle", "pill"], default: "text" },
      { name: "lines", kind: "number", default: 1 },
      { name: "width", kind: "text", default: "" },
      { name: "height", kind: "text", default: "" },
      { name: "aspect", kind: "text", default: "" },
    ],
  },
  {
    tag: "hex-spinner",
    title: "Spinner",
    group: "Layout",
    previewHeight: 140,
    description: "Indeterminate activity indicator for work with no measurable progress.",
    usage: [
      {
        text: "Use a spinner only where the wait has **no known extent** and no layout to reserve. Where content is arriving into a known box, a skeleton is better, because it reserves the space instead of occupying it.",
        demo: '<hex-spinner size="16"></hex-spinner> <hex-spinner size="24"></hex-spinner> <hex-spinner size="32"></hex-spinner>',
      },
      {
        text: "Inside a button, keep the label so the button does not resize while the action is in flight.",
        demo: '<hex-button><hex-spinner slot="icon" size="14"></hex-spinner>Saving</hex-button>',
      },
    ],
    props: [
      { name: "size", kind: "number", default: 16 },
      { name: "stroke-width", kind: "number", default: 2 },
      { name: "label", kind: "text", default: "Loading" },
    ],
  },
  {
    tag: "hex-tooltip",
    title: "Tooltip",
    group: "Overlay",
    description: "Short description for the element before it. Shows on hover and on focus.",
    defaultSlot: "Runs a full resync. This can take several minutes.",
    previewHeight: 200,
    previewExtras: `
      <hex-button>Hover or focus me</hex-button>
    `,
    usage: [
      {
        text: "Place the tooltip **immediately after** the element it describes. It wires `aria-describedby` to itself, so the description reaches screen readers as well as pointers.",
        demo: '<hex-button icon="refresh">Resync</hex-button> <hex-tooltip>Runs a full resync. This can take several minutes.</hex-tooltip>',
      },
      {
        text: "A tooltip must never carry the only copy of something important. It is unavailable to touch users and disappears on Escape, so treat it as a hint rather than as content.",
        demo: '<hex-button variant="outline" color="secondary" icon-only icon="refresh" aria-label="Reload"></hex-button> <hex-tooltip placement="bottom">Reload the current view</hex-tooltip>',
      },
    ],
    props: [
      { name: "placement", kind: "select", options: ["top", "bottom", "left", "right"], default: "top" },
      { name: "delay", kind: "number", default: 150 },
      { name: "disabled", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-menu",
    title: "Menu",
    group: "Overlay",
    description: "Menu anchored to the element before it, with full keyboard navigation.",
    defaultSlot: `
      <hex-menu-item value="rename" icon="settings">Rename</hex-menu-item>
      <hex-menu-item value="duplicate" icon="layers">Duplicate</hex-menu-item>
      <hex-menu-item value="delete" icon="trash" danger>Delete</hex-menu-item>
    `,
    previewHeight: 340,
    previewExtras: `
      <hex-button variant="outline" color="secondary">Actions</hex-button>
    `,
    usage: [
      {
        text: "Put the menu **after its trigger**. It sets `aria-haspopup` and `aria-expanded` on the trigger, and opens on click or arrow key. Arrows and Home/End move through the items, and closing returns focus to the trigger.",
        demo: '<hex-button variant="outline" color="secondary" icon-only aria-label="More"><hex-icon slot=\"icon\" size=\"14\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"5\" r=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/><circle cx=\"12\" cy=\"19\" r=\"1.6\"/></svg></hex-icon></hex-button> <hex-menu><hex-menu-item value="rename" icon="settings">Rename</hex-menu-item><hex-menu-item value="duplicate" icon="layers">Duplicate</hex-menu-item><hex-menu-item value="delete" icon="trash" danger>Delete</hex-menu-item></hex-menu>',
      },
      {
        text: "Mark destructive entries with **danger**, and keep them last so the pointer does not pass over them on the way to anything else.",
        demo: '<hex-button>Actions</hex-button> <hex-menu align="start"><hex-menu-item icon="download">Export CSV</hex-menu-item><hex-menu-item icon="refresh">Resync</hex-menu-item><hex-menu-item icon="trash" danger>Delete cluster</hex-menu-item></hex-menu>',
      },
    ],
    props: [
      { name: "placement", kind: "select", options: ["bottom", "top", "left", "right"], default: "bottom" },
      { name: "align", kind: "select", options: ["start", "center", "end"], default: "start" },
    ],
  },
  {
    tag: "hex-popover",
    title: "Popover",
    group: "Overlay",
    description: "Positioning primitive for overlays. Flips and shifts to stay in the viewport.",
    defaultSlot: `<div style="padding:10px 14px">Anchored, flipped and shifted as needed</div>`,
    previewHeight: 320,
    previewExtras: `
      <hex-button>Open popover</hex-button>
    `,
    usage: [
      {
        text: "Use `hex-popover` directly only when building a new overlay. Reach for **tooltip** for descriptions and **menu** for action lists, both of which are built on this.",
        demo: '<hex-button id="pop-demo-trigger">Open popover</hex-button> <hex-popover placement="bottom"><div style="padding:10px 14px">Anchored, flipped and shifted as needed</div></hex-popover>',
      },
    ],
    props: [
      { name: "placement", kind: "select", options: ["bottom", "top", "left", "right"], default: "bottom" },
      { name: "align", kind: "select", options: ["center", "start", "end"], default: "center" },
      { name: "distance", kind: "number", default: 6 },
      { name: "open", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-kbd",
    title: "Keyboard hint",
    group: "Tokens",
    previewHeight: 120,
    description: "Small monospace key cap. Use for keyboard shortcut hints in tooltips and help surfaces.",
    defaultSlot: "⌘K",
    usage: [
      {
        text: "Use it for keys the reader is meant to press. Write them as they appear on the keyboard, and wrap one key per element, with the separator left as plain text between them.",
        demo: '<span>Press <hex-kbd>Ctrl</hex-kbd> + <hex-kbd>K</hex-kbd> to search, or <hex-kbd>Esc</hex-kbd> to dismiss.</span>',
      },
    ],
    props: [],
  },
  {
    tag: "hex-avatar",
    title: "Avatar",
    group: "User",
    description: "Stands in for a person beside their name or in a row, tinted by their role.",
    usage: [
      {
        text: "Pass the **name** and let it derive the letter. A username is a single token, so there are no initials to take, and deriving in one place keeps the rule off every call site. A blank name shows a question mark.",
        demo: '<div style="display:flex;gap:8px;align-items:center"><hex-avatar name="velvet_otter"></hex-avatar><hex-avatar name="binaryfloof" role-color="moderator"></hex-avatar><hex-avatar name="rowan" role-color="admin"></hex-avatar><hex-avatar></hex-avatar></div>',
      },
      {
        text: "Give it a **src** without worrying about whether the image resolves. The letter is painted underneath and the image covers it, so a deleted post or a dead URL settles back to the letter instead of a broken glyph.",
        demo:
          '<div style="display:flex;gap:8px;align-items:center"><hex-avatar name="rowan" src="data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%2024%2024%27%3E%3Crect%20width%3D%2724%27%20height%3D%2724%27%20fill%3D%27%234a6fa5%27%2F%3E%3Cpath%20d%3D%27M8.25%209.1%208.85%204.3%2010.6%206.75z%27%20fill%3D%27%23cfe0f0%27%2F%3E%3Cpath%20d%3D%27M15.75%209.1%2015.15%204.3%2013.4%206.75z%27%20fill%3D%27%23cfe0f0%27%2F%3E%3Ccircle%20cx%3D%2712%27%20cy%3D%2710.5%27%20r%3D%274%27%20fill%3D%27%23cfe0f0%27%2F%3E%3Cpath%20d%3D%27M2%2024c1.6-6%2018.4-6%2020%200z%27%20fill%3D%27%23cfe0f0%27%2F%3E%3C%2Fsvg%3E"></hex-avatar><hex-avatar name="velvet_otter" src="/deleted.png" role-color="admin"></hex-avatar></div>',
      },
      {
        text: "Set **href** where the avatar leads to a profile. It renders an anchor, so middle-click and Open in new tab work, and the name supplies the accessible label.",
        demo: '<div style="display:flex;gap:8px;align-items:center"><hex-avatar name="rowan" href="#avatar" role-color="admin"></hex-avatar><hex-avatar name="velvet_otter" href="#avatar"></hex-avatar></div>',
      },
      {
        text: "Size by context rather than by importance. **xs** and **sm** sit inline beside text, while **md** suits a row. **lg** and **xl** belong on a profile.",
        demo: '<div style="display:flex;gap:8px;align-items:center"><hex-avatar size="xs" name="anna"></hex-avatar><hex-avatar size="sm" name="bran"></hex-avatar><hex-avatar size="md" name="cleo"></hex-avatar><hex-avatar size="lg" name="dorn"></hex-avatar><hex-avatar size="xl" name="esk"></hex-avatar></div>',
      },
    ],
    props: [
      { name: "role-color", kind: "select", options: userRoles, default: "member" },
      { name: "size", kind: "select", options: ["xs", "sm", "md", "lg", "xl"], default: "md" },
      { name: "name", kind: "text", default: "rowan" },
      { name: "src", kind: "text", default: "" },
      { name: "href", kind: "text", default: "" },
    ],
  },
  {
    tag: "hex-username",
    title: "Username",
    group: "User",
    description:
      "Role-tinted username text. Adds a strikethrough for blocked users and an optional verified chexagon badge.",
    defaultSlot: "rowan",
    usage: [
      {
        text: "The colour states a role, so use it only where the role matters. In a dense list, colouring every name turns the signal into noise.",
        demo: '<div style="display:flex;gap:12px;flex-wrap:wrap"><hex-username>member</hex-username><hex-username role-color="moderator">moderator</hex-username><hex-username role-color="admin">admin</hex-username><hex-username role-color="former-staff">former staff</hex-username></div>',
      },
      {
        text: "**blocked** strikes the name through. Add **verified** where the account has been confirmed.",
        demo: '<div style="display:flex;gap:12px;flex-wrap:wrap"><hex-username role-color="blocked">blocked_user</hex-username><hex-username role-color="member" verified>verified_user</hex-username></div>',
      },
    ],
    props: [
      { name: "role-color", kind: "select", options: userRoles, default: "member" },
      { name: "verified", kind: "boolean", default: false },
      { name: "href", kind: "text", default: "" },
    ],
  },
  {
    tag: "hex-markup",
    title: "Markup",
    group: "Content",
    previewHeight: 420,
    previewSurface: "card",
    defaultSlot: `
      <h2>Tag group: canines</h2>
      <p>See <a class="dtext-link dtext-post-search-link" href="#">canine</a>, the
      <a class="dtext-link dtext-artist-id-link" href="#">artist page</a>, or the
      <a class="dtext-link dtext-external-link" href="#">upstream wiki</a>.</p>
      <ul><li>First item</li><li>Second, with <span class="inline-code">inline code</span></li></ul>
      <hex-quote><p>Quoted guidance from a staff member.</p><p>It runs over two paragraphs.</p></hex-quote>
      <p>The reply picks up after the quote.</p>
    `,
    description: "Scopes typography for rendered DText. Styles the markup rather than replacing it.",
    usage: [
      {
        text: "Wrap **rendered DText** in `hex-markup`. dmark emits ordinary HTML carrying `dtext-*` classes, so this styles that output in place instead of asking you to swap every node for a custom element.",
        demo: '<hex-markup><h3>Heading</h3><p>A paragraph with a <a class="dtext-link" href="#">link</a> and <span class="inline-code">code</span>.</p><ul><li>One</li><li>Two</li></ul></hex-markup>',
      },
      {
        text: "Reference links carry their own colour, so an artist link reads gold and a tag search reads blue, matching the site they came from. External links get an arrow.",
        demo: '<hex-markup><p><a class="dtext-link dtext-artist-id-link" href="#">artist</a> &middot; <a class="dtext-link dtext-post-search-link" href="#">tag search</a> &middot; <a class="dtext-link dtext-external-link" href="#">external</a></p></hex-markup>',
      },
      {
        text: "Use **dense** inside a comment or a list row, where full paragraph spacing would waste the space.",
        demo: '<hex-markup dense><p>First paragraph.</p><p>Second paragraph, tightened.</p></hex-markup>',
      },
    ],
    props: [{ name: "dense", kind: "boolean", default: false }],
  },
  {
    tag: "hex-quote",
    title: "Quote",
    group: "Content",
    description:
      "Sets quoted words apart from the writing around them.",
    defaultSlot: "The hex tile is the brand. Every full-page surface uses a tiled hex pattern.",
    usage: [
      {
        text: "Use it for words that came from somewhere else, most often rendered DText. It is not a callout: for something the reader must act on, use **alert**.",
        demo: '<hex-quote>Approvals stay open until a second reviewer signs off.</hex-quote>',
      },
      {
        text: "Set **stripe-color** when the quote is attributed and the colour carries that attribution, such as a tag category. Leave it alone otherwise.",
        demo: '<div style="display:flex;flex-direction:column;gap:8px"><hex-quote variant="alt">An alternate surface, for a quote inside a quote.</hex-quote><hex-quote stripe-color="var(--hex-tag-artist)">Attributed to an artist.</hex-quote></div>',
      },
    ],
    props: [
      { name: "variant", kind: "select", options: ["default", "alt"], default: "default" },
      { name: "stripe-color", kind: "text", default: "", description: "Any CSS color overriding the variant." },
    ],
  },
  {
    tag: "hex-section",
    title: "Section",
    group: "Surfaces",
    previewHeight: 240,
    description:
      "Puts detail a reader can skip behind a heading they can open.",
    defaultSlot: "Region: us-east-1. Nodes: 12. Version: 2.14.0.",
    namedSlots: {
      heading:
        'Cluster configuration <hex-chip pill style="font-size: 10px; padding: 2px 8px;">12</hex-chip>',
    },
    previewSurface: "page",
    usage: [
      {
        text: "Collapse detail that most readers will skip, and **leave open what most readers need**. A section that hides the main content saves nothing and costs a click.",
        demo: '<div style="width:340px"><hex-section open><span slot="heading">Request details</span>Everything a reviewer needs in order to decide.</hex-section></div>',
      },
      {
        text: "Use the **trailing** slot for a count or a status, so the heading says how much is hidden before anyone opens it.",
        demo: '<div style="width:340px"><hex-section><span slot="heading">Advanced</span><hex-chip slot="trailing" pill>Idle</hex-chip>Options most readers never change.</hex-section></div>',
      },
    ],
    props: [{ name: "open", kind: "boolean", default: true }],
  },
  {
    tag: "hex-code",
    title: "Code",
    group: "Content",
    previewHeight: 140,
    description: "Monospace code element, inline inside a sentence or set apart as a preformatted block.",
    defaultSlot: "--hex-color-primary",
    usage: [
      {
        text: "Use the inline form for identifiers inside a sentence, such as a flag or a field name. It keeps the reading line intact.",
        demo: '<span>Set <hex-code>--hex-radius-md</hex-code> to change the corner radius, or pass <hex-code>variant=\"raised\"</hex-code> for a physical button.</span>',
      },
      {
        text: "Use **block** for anything the reader is meant to copy or scan line by line. It scrolls horizontally rather than wrapping, so code keeps its shape.",
        demo: '<div style="width:340px"><hex-code block>import { dmarkHandlers } from \"hexagonal\";\nrenderAstToHtml(ast, { ...htmlHandlers, ...dmarkHandlers });</hex-code></div>',
      },
    ],
    props: [{ name: "block", kind: "boolean", default: false }],
  },
  {
    tag: "hex-time",
    title: "Time",
    group: "Content",
    previewHeight: 140,
    description: "A timestamp written the way a reader thinks about it.",
    usage: [
      {
        text: "Leave it on **relative** where the reader cares how long ago something happened. Switch to **datetime** or **date** where the exact moment is the point, such as a record someone will quote back.",
        demo: '<div style="display:flex;flex-direction:column;gap:6px"><span>Uploaded <hex-time datetime="2026-09-14T09:12:00Z"></hex-time></span><span>Uploaded <hex-time format="datetime" datetime="2026-09-14T09:12:00Z"></hex-time></span></div>',
      },
      {
        text: "The exact timestamp stays in the tooltip, so a reader who needs the precise moment can hover for it at no cost in layout space.",
        demo: '<span>Hover this: <hex-time datetime="2026-06-01T17:45:00Z"></hex-time></span>',
      },
      {
        text: "It takes the colour and font of its surroundings, so it sits in a sentence, a caption or a table cell without configuration.",
        demo: '<div style="display:flex;flex-direction:column;gap:6px"><span style="color:var(--hex-fg-2);font-size:12px">Posted <hex-time datetime="2026-09-17T11:00:00Z"></hex-time></span><strong style="color:var(--hex-color-primary)">Flagged <hex-time datetime="2026-09-19T08:30:00Z"></hex-time></strong></div>',
      },
      {
        text: "Add **live** where the page stays open and the reader keeps watching, such as a queue or a dashboard. Leave it off for a list that gets re-fetched anyway, so no timer runs for text nobody is reading.",
        demo: '<span>Updated <hex-time live datetime="2026-09-19T11:59:30Z"></hex-time></span>',
      },
    ],
    props: [
      { name: "datetime", kind: "text", default: "2026-09-14T09:12:00Z" },
      { name: "format", kind: "select", options: ["relative", "datetime", "date"], default: "relative" },
      { name: "live", kind: "boolean", default: false },
    ],
  },
  {
    tag: "hex-spoiler",
    title: "Spoiler",
    group: "Content",
    previewHeight: 140,
    description: "Inline censor for content that should not be read by accident. Reveals on click, so moving a pointer across the page leaves it covered.",
    defaultSlot: "the Guardian of the Hexagon",
    usage: [
      {
        text: "Click or keyboard activation reveals it. Hover does not, since a pointer passing over a spoiler is not consent to read it.",
        demo: '<span>Ending: <hex-spoiler>the butler did it</hex-spoiler>.</span>',
      },
      {
        text: "Links inside stay **inert until revealed**, so the first click uncovers the text instead of following the link. Hidden content stays out of the accessibility tree.",
        demo: '<span>See <hex-spoiler>the <a href="#">full writeup</a> for details</hex-spoiler>.</span>',
      },
    ],
    props: [],
  },
  {
    tag: "hex-dialog",
    title: "Dialog",
    group: "Surfaces",
    description:
      "Modal for a decision that has to be made before anything else can continue. It keeps focus inside and closes on Escape.",
    defaultSlot:
      "This will permanently remove the cluster and all of its data. This action cannot be undone.",
    namedSlots: {
      heading: "Delete cluster?",
      actions:
        '<hex-button slot="actions" variant="outline" color="secondary">Cancel</hex-button><hex-button slot="actions" color="danger">Delete</hex-button>',
    },
    previewSurface: "page",
    previewHeight: 400,
    previewExtras: `
      <hex-button onclick="document.querySelector('hex-dialog')?.show()">Open dialog</hex-button>
    `,
    props: [
      {
        name: "open",
        kind: "boolean",
        default: true,
        description:
          "Toggle to open as a modal. Covers the entire viewport while open.",
      },
      { name: "size", kind: "select", options: ["sm", "md", "lg"], default: "md" },
      {
        name: "no-close",
        kind: "boolean",
        default: false,
        description:
          "Hides the X, disables backdrop dismissal, and switches the role to `alertdialog`. Use for confirmations the user must explicitly acknowledge.",
      },
      {
        name: "no-backdrop-close",
        kind: "boolean",
        default: false,
        description: "Disable click-outside-to-close while keeping the X button.",
      },
    ],
    usage: [
      {
        text: "Trigger the dialog from a button by calling `.show()` on the element. ESC, the close button, or a backdrop click all dismiss it.",
        demo: `
          <hex-button onclick="document.getElementById('demo-info').show()">Open dialog</hex-button>
          <hex-dialog id="demo-info">
            <span slot="heading">Cluster details</span>
            Region us-east-1, 12 nodes, version 2.14.0. Auto-scaling enabled at 68% capacity.
            <hex-button slot="actions" variant="outline" color="secondary"
              onclick="document.getElementById('demo-info').close()">Close</hex-button>
          </hex-dialog>
        `,
      },
      {
        text: "Set `no-close` for confirmations the user must explicitly acknowledge. The X disappears, backdrop clicks are ignored, the role becomes `alertdialog`, and dismissal must go through one of the action buttons.",
        demo: `
          <hex-button color="danger" onclick="document.getElementById('demo-confirm').show()">Delete cluster</hex-button>
          <hex-dialog id="demo-confirm" no-close>
            <span slot="heading">Delete cluster?</span>
            This will permanently remove the cluster and all of its data. This action cannot be undone.
            <hex-button slot="actions" variant="outline" color="secondary"
              onclick="document.getElementById('demo-confirm').close()">Cancel</hex-button>
            <hex-button slot="actions" color="danger"
              onclick="document.getElementById('demo-confirm').close('confirmed')">Delete</hex-button>
          </hex-dialog>
        `,
      },
      {
        text: "Listen for the `hex-close` event to react to dismissal. The event detail includes the `returnValue` passed to `.close(value)` so you can tell confirm from cancel.",
      },
    ],
  },
  {
    tag: "hex-error",
    title: "Error",
    group: "Content",
    previewHeight: 260,
    previewSurface: "card",
    description: "Fills a region that failed, so the space reads as broken instead of empty.",
    usage: [
      {
        text: "This renders a failure, and catching one stays with the app. Web components have no counterpart to a framework error boundary, so reach for this inside whatever already catches, such as a React boundary's fallback.",
        demo: '<div style="height:160px"><hex-error heading="Something went wrong :(" style="height:100%">Please inform us about this issue.</hex-error></div>',
      },
      {
        text: "Keep **crash** for a failure nobody expected, where the reader can do little beyond reporting it. The stripes claim the whole region.",
        demo: '<div style="height:150px"><hex-error heading="Something went wrong :(" style="height:100%">Please inform us about this issue.</hex-error></div>',
      },
      {
        text: "Switch to **hint** for a failure you can name, such as a request that came back 503. Stripes on a handled error overstate it, and the reader stops trusting them on the one that matters.",
        demo: '<div style="height:150px"><hex-error variant="hint" heading="503: Server is offline" style="height:100%"></hex-error></div>',
      },
    ],
    props: [
      { name: "variant", kind: "select", options: ["crash", "hint"], default: "crash" },
      { name: "heading", kind: "text", default: "Something went wrong :(" },
    ],
  },
  {
    tag: "hex-alert",
    title: "Alert",
    group: "Content",
    description:
      "Tells the reader something they need to notice, tinted by how serious it is.",
    defaultSlot: "All 12 nodes updated to version 2.15.0",
    namedSlots: {
      heading: "Deployment successful",
      actions:
        '<hex-button slot="actions" variant="ghost" color="secondary" size="sm">View logs</hex-button><hex-button slot="actions" variant="ghost" color="secondary" size="sm">Details</hex-button>',
    },
    previewSurface: "page",
    previewHeight: 320,
    usage: [
      {
        text: "Use an alert for something that happened and needs a response. **error** announces assertively; the other variants announce politely, so reserve error for what actually blocks the reader.",
        demo: '<div style="display:flex;flex-direction:column;gap:8px;width:360px"><hex-alert variant="success"><span slot="heading">Saved</span>Your changes are live.</hex-alert><hex-alert variant="error"><span slot="heading">Could not save</span>The connection dropped before the write completed.</hex-alert></div>',
      },
      {
        text: "Put the recovery in the **actions** slot. An error that states a problem without offering the next step leaves the reader to guess.",
        demo: '<div style="width:360px"><hex-alert variant="warning"><span slot="heading">Session expiring</span>You will be signed out in two minutes.<hex-button slot="actions" size="sm">Stay signed in</hex-button></hex-alert></div>',
      },
    ],
    props: [
      {
        name: "variant",
        kind: "select",
        options: ["success", "error", "warning", "info"],
        default: "success",
      },
      { name: "no-close", kind: "boolean", default: false },
    ],
  },
];

export function findComponent(tag: string): ComponentEntry | undefined {
  return components.find((c) => c.tag === tag);
}
