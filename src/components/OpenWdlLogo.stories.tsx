import type { Meta, StoryObj } from "@storybook/react";
import { OpenWdlLogo } from "./OpenWdlLogo";
import type { LogoVariant } from "./OpenWdlLogo";

const meta: Meta<typeof OpenWdlLogo> = {
  title: "Brand/OpenWdlLogo",
  component: OpenWdlLogo,
  args: { height: 32 },
};
export default meta;

type Story = StoryObj<typeof OpenWdlLogo>;

/** Backgrounds each variant is drawn for, so the artwork stays legible here. */
const SWATCH: Record<LogoVariant, string> = {
  "teal-white": "var(--gray-900)",
  "teal-black": "var(--gray-50)",
  white: "var(--gray-900)",
  black: "var(--gray-50)",
};

const VARIANTS: LogoVariant[] = ["teal-white", "teal-black", "white", "black"];

/** Every variant, as the full lockup and as the standalone mark. */
export const All: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: 640 }}>
      {VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2rem",
            padding: "1rem 1.25rem",
            borderRadius: "var(--radius)",
            background: SWATCH[variant],
          }}
        >
          <OpenWdlLogo {...args} variant={variant} />
          <OpenWdlLogo {...args} variant={variant} mark="icon" />
        </div>
      ))}
    </div>
  ),
};

/**
 * The default: no `variant`, so the artwork follows the active theme in pure
 * CSS. Flip the theme toolbar to light — the wordmark stays legible and the
 * accessible name never changes.
 */
export const Auto: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "2rem",
        padding: "1rem 1.25rem",
        borderRadius: "var(--radius)",
        background: "var(--bg)",
      }}
    >
      <OpenWdlLogo {...args} />
      <OpenWdlLogo {...args} mark="icon" />
    </div>
  ),
};
