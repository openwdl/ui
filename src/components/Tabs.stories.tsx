import type { Meta, StoryObj } from "@storybook/react";
import { CodeBlock } from "./CodeBlock";
import { Tabs } from "./Tabs";

const meta: Meta<typeof Tabs> = {
  title: "Navigation/Tabs",
  component: Tabs,
};
export default meta;

type Story = StoryObj<typeof Tabs>;

/** Three tabs showing the same task in WDL, its inputs, and the CLI invocation. */
export const CodeSamples: Story = {
  args: {
    "aria-label": "Code samples",
    items: [
      {
        id: "wdl",
        label: "main.wdl",
        content: (
          <CodeBlock
            lang="wdl"
            filename="main.wdl"
            code={`version 1.3

workflow main {
  input { String greeting }
  call say { greeting }
}`}
          />
        ),
      },
      {
        id: "inputs",
        label: "inputs.json",
        content: (
          <CodeBlock
            lang="json"
            filename="inputs.json"
            code={`{
  "main.greeting": "hello"
}`}
          />
        ),
      },
      {
        id: "run",
        label: "Run it",
        content: (
          <CodeBlock lang="bash" filename="run.sh" code="miniwdl run main.wdl -i inputs.json" />
        ),
      },
    ],
  },
};

/** Plain text panels with the second tab selected on first render. */
export const DefaultIndex: Story = {
  args: {
    "aria-label": "Engines",
    defaultIndex: 1,
    items: [
      { label: "Cromwell", content: "A JVM engine maintained by the Broad Institute." },
      { label: "miniwdl", content: "A local-first Python runner with a rich CLI." },
      { label: "Sprocket", content: "A Rust toolchain for WDL developer tooling." },
    ],
  },
};
