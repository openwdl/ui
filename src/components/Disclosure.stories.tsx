import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Disclosure } from "./Disclosure";

const meta: Meta<typeof Disclosure> = {
  title: "Content/Disclosure",
  component: Disclosure,
  args: { controlsId: "disclosure-panel", label: "On this page" },
};
export default meta;

type Story = StoryObj<typeof Disclosure>;

/** Uncontrolled: the component owns its open state. */
export const Uncontrolled: Story = {
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <Disclosure {...args}>
        <ul style={{ margin: "0.75rem 0 0", paddingLeft: "1.25rem" }}>
          <li><a href="#tasks">Tasks</a></li>
          <li><a href="#workflows">Workflows</a></li>
          <li><a href="#structs">Structs</a></li>
        </ul>
      </Disclosure>
    </div>
  ),
};

function ControlledExample() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ maxWidth: 320 }}>
      <Disclosure
        controlsId="disclosure-panel"
        label="On this page"
        open={open}
        onToggle={() => setOpen((value) => !value)}
      >
        <p style={{ margin: "0.75rem 0 0" }}>The parent decides whether this panel is open.</p>
      </Disclosure>
      <p style={{ marginTop: "0.75rem" }}>Parent state: {open ? "open" : "closed"}</p>
    </div>
  );
}

/** Controlled: the parent owns state, so both `open` and `onToggle` are required. */
export const Controlled: Story = {
  render: () => <ControlledExample />,
};

function TriggerOnlyExample() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ maxWidth: 320 }}>
      <Disclosure
        controlsId="external-region"
        label="Chapters"
        open={open}
        onToggle={() => setOpen((value) => !value)}
      />
      <div id="external-region" hidden={!open} style={{ marginTop: "0.75rem" }}>
        A region the disclosure controls but does not render.
      </div>
    </div>
  );
}

/** Trigger only: `controlsId` points at a region rendered elsewhere. */
export const TriggerOnly: Story = {
  render: () => <TriggerOnlyExample />,
};
