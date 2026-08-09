import { fireEvent, render, screen } from "@testing-library/react";
import { Tabs, type TabItem } from "./Tabs";

const ITEMS: TabItem[] = [
  { label: "One", content: "First panel" },
  { label: "Two", content: "Second panel" },
  { label: "Three", content: "Third panel" },
];

describe("Tabs", () => {
  it("renders one tab per item and exactly one visible panel", () => {
    render(<Tabs items={ITEMS} />);

    expect(screen.getAllByRole("tab")).toHaveLength(3);
    const panels = screen.getAllByRole("tabpanel");
    expect(panels).toHaveLength(1);
    expect(panels[0]).toHaveTextContent("First panel");
  });

  it("selects the first tab by default", () => {
    render(<Tabs items={ITEMS} />);

    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "false");
  });

  it("switches the selected tab and visible panel on click", () => {
    render(<Tabs items={ITEMS} />);

    fireEvent.click(screen.getByRole("tab", { name: "Three" }));

    expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "false");
    const panels = screen.getAllByRole("tabpanel");
    expect(panels).toHaveLength(1);
    expect(panels[0]).toHaveTextContent("Third panel");
  });

  it("moves selection forward with ArrowRight and wraps at the end", () => {
    render(<Tabs items={ITEMS} />);

    fireEvent.keyDown(screen.getByRole("tab", { name: "One" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(screen.getByRole("tab", { name: "Two" }), { key: "ArrowRight" });
    fireEvent.keyDown(screen.getByRole("tab", { name: "Three" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tabpanel")[0]).toHaveTextContent("First panel");
  });

  it("moves selection backward with ArrowLeft and wraps at the start", () => {
    render(<Tabs items={ITEMS} />);

    fireEvent.keyDown(screen.getByRole("tab", { name: "One" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(screen.getByRole("tab", { name: "Three" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "true");
  });

  it("jumps to the first and last tab with Home and End", () => {
    render(<Tabs items={ITEMS} defaultIndex={1} />);

    fireEvent.keyDown(screen.getByRole("tab", { name: "Two" }), { key: "End" });
    expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(screen.getByRole("tab", { name: "Three" }), { key: "Home" });
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
  });

  it("moves DOM focus along with arrow-key selection", () => {
    render(<Tabs items={ITEMS} />);

    fireEvent.keyDown(screen.getByRole("tab", { name: "One" }), { key: "ArrowRight" });

    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
  });

  it("keeps a roving tabIndex with only the selected tab reachable", () => {
    render(<Tabs items={ITEMS} />);

    fireEvent.click(screen.getByRole("tab", { name: "Two" }));

    const [one, two, three] = screen.getAllByRole("tab");
    expect(one).toHaveAttribute("tabindex", "-1");
    expect(two).toHaveAttribute("tabindex", "0");
    expect(three).toHaveAttribute("tabindex", "-1");
  });

  it("cross-references each tab and its panel by id", () => {
    render(<Tabs items={ITEMS} />);

    const tab = screen.getByRole("tab", { name: "One" });
    const panel = screen.getByRole("tabpanel");

    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(tab.id);
    expect(tab.id).toBeTruthy();
    expect(panel.id).toBeTruthy();
  });

  it("generates non-colliding ids for two instances on one page", () => {
    render(
      <>
        <Tabs items={ITEMS} aria-label="First group" />
        <Tabs items={ITEMS} aria-label="Second group" />
      </>,
    );

    const ids = screen.getAllByRole("tab").map((tab) => tab.id);
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(6);

    const panelIds = screen.getAllByRole("tabpanel").map((panel) => panel.id);
    expect(new Set(panelIds).size).toBe(2);
  });

  it("uses an explicit idPrefix and per-item ids when supplied", () => {
    render(<Tabs items={[{ id: "wdl", label: "WDL", content: "body" }]} idPrefix="samples" />);

    expect(screen.getByRole("tab")).toHaveAttribute("id", "samples-tab-wdl");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "samples-panel-wdl");
  });

  it("labels the tablist from aria-label", () => {
    render(<Tabs items={ITEMS} aria-label="Code samples" />);

    expect(screen.getByRole("tablist", { name: "Code samples" })).toBeInTheDocument();
  });

  it("clamps an out-of-range defaultIndex", () => {
    const { unmount } = render(<Tabs items={ITEMS} defaultIndex={9} />);
    expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");
    unmount();

    render(<Tabs items={ITEMS} defaultIndex={-4} />);
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
  });

  it("renders an empty tablist without throwing when there are no items", () => {
    expect(() => render(<Tabs items={[]} aria-label="Empty" />)).not.toThrow();

    expect(screen.getByRole("tablist")).toBeEmptyDOMElement();
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.queryAllByRole("tabpanel")).toHaveLength(0);
  });

  it("forwards native div props to the wrapper", () => {
    render(<Tabs items={ITEMS} data-testid="group" />);

    expect(screen.getByTestId("group")).toContainElement(screen.getByRole("tablist"));
  });
});
