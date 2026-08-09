import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { Pagination } from "./Pagination";

const PREV = { href: "/docs/intro/", label: "Previous", title: "Introduction" };
const NEXT = { href: "/docs/tasks/", label: "Next", title: "Tasks and commands" };

describe("Pagination", () => {
  it("renders a navigation landmark named 'Pagination' by default", () => {
    render(<Pagination prev={PREV} next={NEXT} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
  });

  it("uses an overridden accessible name for the landmark", () => {
    render(<Pagination prev={PREV} aria-label="More in this genre" />);
    expect(screen.getByRole("navigation", { name: "More in this genre" })).toBeInTheDocument();
  });

  it("renders only the previous link, marked rel=prev", () => {
    render(<Pagination prev={PREV} />);
    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("rel", "prev");
    expect(links[0]).toHaveAttribute("href", "/docs/intro/");
  });

  it("renders only the next link, marked rel=next", () => {
    render(<Pagination next={NEXT} />);
    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("rel", "next");
    expect(links[0]).toHaveAttribute("href", "/docs/tasks/");
  });

  // Layout contract: a lone `next` must hold the trailing grid column rather
  // than collapsing to the start of the row.
  it("places the next link in the trailing grid column even when it is alone", () => {
    render(<Pagination next={NEXT} />);
    expect(screen.getByRole("link").className).toContain("next");

    const css = readFileSync(resolve(__dirname, "Pagination.module.css"), "utf8");
    expect(css).toMatch(/\.next\s*\{[^}]*grid-column:\s*2/s);
    expect(css).toMatch(/\.prev\s*\{[^}]*grid-column:\s*1/s);
    expect(css).not.toMatch(/\.pagination\s*\{[^}]*justify-content/s);
  });

  it("renders both links in prev-then-next DOM order", () => {
    render(<Pagination prev={PREV} next={NEXT} />);
    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("rel", "prev");
    expect(links[1]).toHaveAttribute("rel", "next");
  });

  it("hides the directional arrow glyphs from assistive technology", () => {
    const { container } = render(<Pagination prev={PREV} next={NEXT} />);
    const arrows = container.querySelectorAll("svg");

    expect(arrows).toHaveLength(2);
    arrows.forEach((arrow) => expect(arrow).toHaveAttribute("aria-hidden", "true"));
  });

  it("names each link by its label and title, without the arrow", () => {
    render(<Pagination prev={PREV} next={NEXT} />);

    expect(screen.getByRole("link", { name: "Previous Introduction" })).toHaveAttribute(
      "rel",
      "prev",
    );
    expect(screen.getByRole("link", { name: "Next Tasks and commands" })).toHaveAttribute(
      "rel",
      "next",
    );
  });

  it("forwards native nav attributes and merges the class name", () => {
    render(<Pagination prev={PREV} className="custom" data-testid="pager" />);
    const nav = screen.getByTestId("pager");

    expect(nav.tagName).toBe("NAV");
    expect(nav.className).toContain("custom");
    expect(within(nav).getByRole("link")).toBeInTheDocument();
  });

  it("renders nothing when neither end is supplied", () => {
    const { container } = render(<Pagination />);
    expect(container).toBeEmptyDOMElement();
  });
});
