import { render, screen } from "@testing-library/react";
import { Callout } from "./Callout";

describe("Callout", () => {
  it("renders its body content", () => {
    render(<Callout>Be careful here.</Callout>);
    expect(screen.getByText("Be careful here.")).toBeInTheDocument();
  });

  it("uses the default per-variant title", () => {
    render(<Callout variant="warning">text</Callout>);
    expect(screen.getByText("Warning")).toBeInTheDocument();
  });

  it("uses a custom title when provided", () => {
    render(<Callout variant="note" title="Heads up">text</Callout>);
    expect(screen.getByText("Heads up")).toBeInTheDocument();
  });

  it("pairs the icon with the label on one line, above a full-width body", () => {
    render(<Callout>Admonition body.</Callout>);
    const header = screen.getByText("Note").parentElement;

    expect(header?.className).toContain("header");
    expect(header?.querySelector("svg")).toBeInTheDocument();
    // The body is a sibling of the header, not nested beside an icon column,
    // so long prose keeps the full measure instead of being indented.
    expect(screen.getByText("Admonition body.").parentElement)
      .toBe(header?.parentElement);
  });

  it.each(["note", "tip", "warning", "danger"] as const)(
    "renders a decorative line icon for the %s variant",
    (variant) => {
      const { container } = render(<Callout variant={variant}>text</Callout>);
      const icon = container.querySelector("svg");

      expect(icon).toBeInTheDocument();
      expect(icon?.closest("[aria-hidden=true]")).toBeInTheDocument();
    },
  );
});
