import type { Meta, StoryObj } from "@storybook/react";
import { Toc, type TocHeading } from "./Toc";

const headings: TocHeading[] = [
  { depth: 1, id: "spec", text: "WDL 1.2 specification" },
  { depth: 2, id: "tasks", text: "Tasks" },
  { depth: 3, id: "command-section", text: "Command section" },
  {
    depth: 3,
    id: "runtime-section",
    text: "The runtime section",
    parts: [
      { type: "text", value: "The " },
      { type: "code", value: "runtime" },
      { type: "text", value: " section" },
    ],
  },
  { depth: 3, id: "requirements-section", text: "Requirements section" },
  { depth: 2, id: "workflows", text: "Workflows" },
  { depth: 3, id: "scatter", text: "Scatter" },
  { depth: 3, id: "conditionals", text: "Conditionals" },
  { depth: 2, id: "struct-types", text: "Struct types" },
  { depth: 4, id: "struct-literals", text: "Struct literals" },
];

const meta: Meta<typeof Toc> = {
  title: "Navigation/Toc",
  component: Toc,
  args: { headings },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) var(--toc-w)",
          gap: "2rem",
          padding: "1.5rem",
          background: "var(--bg)",
          color: "var(--text)",
        }}
      >
        <article>
          {headings.map((heading) => (
            <p key={heading.id} id={heading.id} style={{ margin: "0 0 4rem" }}>
              {heading.text}
            </p>
          ))}
        </article>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof Toc>;

/**
 * Depth 2 and 3 headings, indented by level. The consumer owns placement —
 * here a grid column supplies the slot the component sticks inside.
 */
export const Default: Story = {};

/** Widening the range pulls in the h1 and the depth-4 heading. */
export const AllDepths: Story = {
  args: { minDepth: 1, maxDepth: 4 },
};

/** A custom landmark name, used for both the ARIA label and the heading. */
export const CustomLabel: Story = {
  args: { label: "Contents" },
};
