import { render, screen } from "@testing-library/react";
import { Table, TableScroll } from "./Table";

const rows = (
  <>
    <thead>
      <tr>
        <th>Name</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>sample_id</td>
        <td>String</td>
      </tr>
    </tbody>
  </>
);

describe("TableScroll", () => {
  it("exposes a region named 'Scrollable table' by default", () => {
    render(<TableScroll>content</TableScroll>);
    expect(screen.getByRole("region", { name: "Scrollable table" })).toBeInTheDocument();
  });

  it("lets the caller override the region's accessible name", () => {
    render(<TableScroll aria-label="Runtime attributes">content</TableScroll>);

    expect(screen.getByRole("region", { name: "Runtime attributes" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Scrollable table" })).not.toBeInTheDocument();
  });

  it("is focusable so keyboard users can scroll it", () => {
    render(<TableScroll>content</TableScroll>);
    const region = screen.getByRole("region", { name: "Scrollable table" });

    expect(region).toHaveAttribute("tabindex", "0");
    region.focus();
    expect(region).toHaveFocus();
  });

  it("renders arbitrary children untouched", () => {
    render(
      <TableScroll>
        <table>
          <tbody>
            <tr>
              <td>own markup</td>
            </tr>
          </tbody>
        </table>
      </TableScroll>,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("own markup")).toBeInTheDocument();
  });

  it("merges a caller className onto the region", () => {
    render(<TableScroll className="wide">content</TableScroll>);
    const region = screen.getByRole("region", { name: "Scrollable table" });

    expect(region).toHaveClass("wide");
    expect(region.className).toContain("scroll");
  });
});

describe("Table", () => {
  it("renders a real table inside the scroll region", () => {
    render(<Table>{rows}</Table>);
    const region = screen.getByRole("region", { name: "Scrollable table" });

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(region).toContainElement(screen.getByRole("table"));
  });

  it("exposes header cells as column headers", () => {
    render(<Table>{rows}</Table>);

    expect(screen.getAllByRole("columnheader").map((c) => c.textContent)).toEqual([
      "Name",
      "Type",
    ]);
  });

  it("forwards aria-label to the region", () => {
    render(<Table aria-label="Task inputs">{rows}</Table>);

    expect(screen.getByRole("region", { name: "Task inputs" })).toBeInTheDocument();
  });

  it("merges a caller className onto the table", () => {
    render(
      <Table className="compact" data-testid="inputs">
        {rows}
      </Table>,
    );
    const table = screen.getByRole("table");

    expect(table).toHaveClass("compact");
    expect(table).toHaveAttribute("data-testid", "inputs");
  });
});
