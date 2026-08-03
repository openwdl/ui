import type { Meta, StoryObj } from "@storybook/react";
import { NavBar } from "./NavBar";

const meta: Meta<typeof NavBar> = {
  title: "Chrome/NavBar",
  component: NavBar,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof NavBar>;

/** Canonical global navbar shared by OpenWDL sites. */
export const Default: Story = {
  args: {},
};
