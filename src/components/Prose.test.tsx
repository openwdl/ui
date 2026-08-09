import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { Prose } from "./Prose";

describe("Prose", () => {
  it("renders its children", () => {
    render(<Prose>Workflows are portable.</Prose>);
    expect(screen.getByText("Workflows are portable.")).toBeInTheDocument();
  });

  it("renders a div by default", () => {
    const { container } = render(<Prose>text</Prose>);
    expect(container.firstElementChild?.tagName).toBe("DIV");
  });

  it.each(["article", "section"] as const)("renders a %s when asked", (as) => {
    const { container } = render(<Prose as={as}>text</Prose>);
    expect(container.firstElementChild?.tagName).toBe(as.toUpperCase());
  });

  it("carries the typography class on the root, with descendants left bare", () => {
    const { container } = render(
      <Prose>
        <h2>Heading</h2>
        <p>
          A paragraph with a <a href="/docs">link</a> in it.
        </p>
        <ul>
          <li>An item</li>
        </ul>
      </Prose>,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root.className).toContain("prose");
    expect(screen.getByRole("heading", { name: "Heading", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "link" })).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("An item");
  });

  it("merges a caller className", () => {
    const { container } = render(<Prose className="docs">text</Prose>);
    const root = container.firstElementChild as HTMLElement;

    expect(root).toHaveClass("docs");
    expect(root.className).toContain("prose");
  });

  it("forwards native attributes", () => {
    render(
      <Prose as="article" aria-label="Release notes">
        text
      </Prose>,
    );
    expect(screen.getByRole("article", { name: "Release notes" })).toBeInTheDocument();
  });

  it("renders a table child without styling it", () => {
    render(
      <Prose>
        <table>
          <tbody>
            <tr>
              <td>cell</td>
            </tr>
          </tbody>
        </table>
      </Prose>,
    );
    expect(screen.getByRole("table")).toBeInTheDocument();

    // Pins the Prose/Table split: tabular styling lives only in Table.module.css.
    const css = readFileSync(resolve(__dirname, "Prose.module.css"), "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      "",
    );
    expect(css).not.toMatch(/(^|[\s,>+~(])(table|thead|tbody|tfoot|tr|th|td)\b/m);
  });
});
