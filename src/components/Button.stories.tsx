import type { Meta, StoryObj } from "@storybook/react";
import { FiArrowRight, FiDownload } from "react-icons/fi";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: { children: "Button" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

/** Primary call-to-action style. */
export const Primary: Story = { args: { variant: "primary" } };

/** Outlined secondary style. */
export const Secondary: Story = { args: { variant: "secondary" } };

/** Low-emphasis ghost style. */
export const Ghost: Story = { args: { variant: "ghost" } };

/** All three sizes side by side. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};

/** Leading and trailing icon slots preserve the label's accessible name. */
export const WithIcons: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Button leadingIcon={<FiDownload />}>Download</Button>
      <Button variant="secondary" trailingIcon={<FiArrowRight />}>Continue</Button>
    </div>
  ),
};

/** Vertical hover lift is available as an explicit opt-in. */
export const LiftOnHover: Story = {
  args: {
    liftOnHover: true,
    trailingIcon: <FiArrowRight />,
  },
};
