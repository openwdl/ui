import type { Meta, StoryObj } from "@storybook/react";
import { Prose } from "./Prose";

const meta: Meta<typeof Prose> = {
  title: "Content/Prose",
  component: Prose,
};
export default meta;

type Story = StoryObj<typeof Prose>;

/** A full typographic specimen of everything Prose styles. */
export const Specimen: Story = {
  render: () => (
    <Prose as="article">
      <h2>Task runtime</h2>
      <p>
        Every task declares the environment it needs in a <code>runtime</code> section.
        Engines read those attributes to schedule the call, so a workflow written once
        runs unchanged on a laptop, an HPC scheduler, or a cloud backend.
      </p>
      <h3>Required attributes</h3>
      <p>
        The specification requires two of them. The rest are hints that an engine may
        honour or ignore.
      </p>
      <ul>
        <li>
          <code>container</code> — the image the command executes inside.
        </li>
        <li>
          <code>memory</code> — a string with a unit suffix, such as <code>8 GiB</code>.
        </li>
        <li>
          Anything else is engine-specific; see the{" "}
          <a href="/docs/runtime">runtime reference</a>.
        </li>
      </ul>
      <blockquote>
        An engine that cannot satisfy a required attribute must fail the call rather
        than silently substitute a default.
      </blockquote>
      <h3>Resolution order</h3>
      <ol>
        <li>Values given in the call&rsquo;s runtime section.</li>
        <li>Defaults declared on the task.</li>
        <li>Engine configuration.</li>
      </ol>
      <hr />
      <p>
        Continue with <a href="/docs/structs">structs</a> to see how larger inputs are
        grouped, or read the <a href="/docs/spec">full specification</a>.
      </p>
    </Prose>
  ),
};

/** The `as` prop swaps the rendered element without changing the typography. */
export const AsSection: Story = {
  render: () => (
    <Prose as="section" aria-label="Summary">
      <h2>Summary</h2>
      <p>Rendered as a landmark section rather than the default div.</p>
    </Prose>
  ),
};
