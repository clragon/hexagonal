import type {} from "@clynamic/hexagonal/react";
import type { HexToggleGroup } from "@clynamic/hexagonal";

export const range = (
  <hex-toggle-group
    value="week"
    size="sm"
    stretch
    onhex-change={(event) => console.log(event.detail)}
  >
    <hex-toggle value="day">Day</hex-toggle>
  </hex-toggle-group>
);

export const levels = (
  <hex-toggle-group
    multiple
    values={["warn", "error"]}
    ref={(el: HexToggleGroup | null) => {
      el?.checkValidity();
    }}
  />
);

export const link = (
  <a href="/users/1">
    <hex-card interactive dense className="row">
      <hex-username roleColor="admin" verified>
        velvet_otter
      </hex-username>
    </hex-card>
  </a>
);

export const toggle = <hex-switch checked onhex-change={(event) => event.detail.checked} />;

export const listbox = (
  <hex-listbox onhex-select={(event) => event.detail.option.text.toUpperCase()} />
);

export const pressed = (
  <hex-toggle-group multiple onhex-change={(event) => event.currentTarget.values.join()} />
);

// @ts-expect-error
export const badDetail = <hex-switch onhex-change={(event) => event.detail.value} />;

export const button = (
  <hex-button variant="raised" iconOnly icon="search" aria-label="Search" />
);

// @ts-expect-error
export const badVariant = <hex-button variant="huge" />;

// @ts-expect-error
export const badValues = <hex-toggle-group values="warn" />;

// @ts-expect-error
export const badHandler = <hex-toggle-group onhex-change="reload" />;
