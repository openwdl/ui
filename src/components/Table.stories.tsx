import type { Meta, StoryObj } from "@storybook/react";
import { Table, TableScroll } from "./Table";

const meta: Meta<typeof Table> = {
  title: "Content/Table",
  component: Table,
};
export default meta;

type Story = StoryObj<typeof Table>;

const INPUTS = [
  ["sample_id", "String", "yes", "Identifier carried through every task."],
  ["reads", "Array[File]", "yes", "Paired FASTQ files for the sample."],
  ["reference", "File", "yes", "Reference genome the aligner indexes."],
  ["threads", "Int", "no", "CPU count handed to the runtime section."],
];

/** A typical documentation data table. */
export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 720 }}>
      <Table aria-label="Workflow inputs">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Required</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {INPUTS.map(([name, type, required, description]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{type}</td>
              <td>{required}</td>
              <td>{description}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  ),
};

/** Too wide for its container: the region scrolls, and takes keyboard focus. */
export const Scrollable: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <Table aria-label="Runtime attributes">
        <thead>
          <tr>
            <th>Attribute</th>
            <th>Type</th>
            <th>Default</th>
            <th>Engines</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>container</td>
            <td>String</td>
            <td>—</td>
            <td>Cromwell, miniwdl, Terra</td>
            <td>Image reference the task executes in.</td>
          </tr>
          <tr>
            <td>memory</td>
            <td>String</td>
            <td>2 GiB</td>
            <td>Cromwell, miniwdl, Terra</td>
            <td>Accepts a unit suffix such as GiB.</td>
          </tr>
          <tr>
            <td>maxRetries</td>
            <td>Int</td>
            <td>0</td>
            <td>Cromwell, miniwdl</td>
            <td>Retries attempted before the call fails.</td>
          </tr>
        </tbody>
      </Table>
    </div>
  ),
};

/** `TableScroll` alone, wrapping a table the caller rendered itself. */
export const ScrollRegionOnly: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <TableScroll aria-label="Supported versions">
        <table>
          <thead>
            <tr>
              <th>Version</th>
              <th>Status</th>
              <th>Released</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1.2</td>
              <td>Current</td>
              <td>2024</td>
            </tr>
            <tr>
              <td>1.1</td>
              <td>Supported</td>
              <td>2021</td>
            </tr>
          </tbody>
        </table>
      </TableScroll>
    </div>
  ),
};
