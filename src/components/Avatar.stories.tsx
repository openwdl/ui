import type { Meta, StoryObj } from "@storybook/react";
import { Avatar, AvatarGroup } from "./Avatar";

/**
 * Stand-in portraits, inlined as data URIs so the stories render identically
 * offline and in CI. Real usage passes a normal image URL.
 */
function portrait(lightness: number): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">` +
    `<rect width="128" height="128" fill="hsl(193 55% ${lightness}%)"/>` +
    `<circle cx="64" cy="48" r="24" fill="hsl(193 30% 92%)"/>` +
    `<circle cx="64" cy="132" r="46" fill="hsl(193 30% 92%)"/>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const meta: Meta<typeof Avatar> = {
  title: "Content/Avatar",
  component: Avatar,
  args: { name: "Venkat Malladi", src: portrait(38), size: 48, ring: false },
};
export default meta;

type Story = StoryObj<typeof Avatar>;

/** A single portrait at the default 48px diameter. */
export const Default: Story = {};

/** The diameter is a free number, driven through `--avatar-size`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Avatar {...args} size={32} />
      <Avatar {...args} size={48} />
      <Avatar {...args} size={66} />
      <Avatar {...args} size={96} />
    </div>
  ),
};

/** With a portrait, and the deterministic initials fallback without one. */
export const PortraitAndInitials: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Avatar {...args} size={66} />
      <Avatar {...args} size={66} src={undefined} />
      <Avatar {...args} size={66} name="Cher" src={undefined} />
      <Avatar {...args} size={66} name="Jane Q. Public" src={undefined} />
    </div>
  ),
};

/** The accent ring marks a featured or primary author. */
export const Ring: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Avatar {...args} size={66} ring={false} />
      <Avatar {...args} size={66} ring />
      <Avatar {...args} size={66} src={undefined} ring />
    </div>
  ),
};

/** Four overlapping portraits; later avatars paint over earlier ones. */
export const Group: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      <AvatarGroup>
        <Avatar name="Venkat Malladi" src={portrait(28)} />
        <Avatar name="Ada Lovelace" src={portrait(38)} />
        <Avatar name="Grace Hopper" />
        <Avatar name="Jane Q. Public" src={portrait(48)} />
      </AvatarGroup>
      <AvatarGroup overlap={28}>
        <Avatar name="Venkat Malladi" src={portrait(28)} size={66} />
        <Avatar name="Ada Lovelace" src={portrait(38)} size={66} />
        <Avatar name="Grace Hopper" size={66} />
        <Avatar name="Jane Q. Public" src={portrait(48)} size={66} />
      </AvatarGroup>
    </div>
  ),
};
