import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, render, screen } from "@testing-library/react";
import { Toc, type TocHeading } from "./Toc";

let observers: FakeIntersectionObserver[] = [];

/** Records what the scroll-spy observed and lets a test fire the callback. */
class FakeIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: readonly number[] = [];
  readonly targets: Element[] = [];
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.rootMargin = options?.rootMargin ?? "";
    observers.push(this);
  }

  observe(element: Element) {
    this.targets.push(element);
  }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  /** Simulates a scroll; the hook re-reads element rects, not the entries. */
  trigger() {
    this.callback([], this);
  }
}

// Unchecked cast: jsdom ships no IntersectionObserver, so the test owns it.
const globalObserverHost = globalThis as {
  IntersectionObserver?: typeof globalThis.IntersectionObserver;
};

/** Creates or repositions heading targets with viewport-relative top edges. */
function placeHeadings(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    let heading = document.getElementById(id);
    if (!heading) {
      heading = document.createElement("h2");
      heading.id = id;
      document.body.append(heading);
    }
    heading.getBoundingClientRect = () => ({ top }) as DOMRect;
  }
}

const headings: TocHeading[] = [
  { depth: 1, id: "title", text: "WDL 1.2" },
  { depth: 2, id: "tasks", text: "Tasks" },
  { depth: 3, id: "runtime", text: "Runtime section" },
  { depth: 4, id: "gpu", text: "gpu" },
];

describe("Toc", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    observers = [];
    globalObserverHost.IntersectionObserver = FakeIntersectionObserver;
  });

  afterEach(() => {
    globalObserverHost.IntersectionObserver = undefined;
  });

  it("renders a navigation landmark named 'On this page' by default", () => {
    render(<Toc headings={headings} />);
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
  });

  it("uses a custom accessible name and heading label", () => {
    render(<Toc headings={headings} label="Contents" />);

    expect(screen.getByRole("navigation", { name: "Contents" })).toBeInTheDocument();
    expect(screen.getByText("Contents")).toBeInTheDocument();
  });

  it("renders one link per in-range heading and excludes out-of-range depths", () => {
    render(<Toc headings={headings} />);

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Tasks",
      "Runtime section",
    ]);
    expect(screen.queryByRole("link", { name: "WDL 1.2" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "gpu" })).not.toBeInTheDocument();
  });

  it("respects minDepth and maxDepth", () => {
    render(<Toc headings={headings} minDepth={1} maxDepth={4} />);

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "WDL 1.2",
      "Tasks",
      "Runtime section",
      "gpu",
    ]);
  });

  it("links each heading by fragment id", () => {
    render(<Toc headings={headings} />);

    expect(screen.getByRole("link", { name: "Tasks" })).toHaveAttribute("href", "#tasks");
    expect(screen.getByRole("link", { name: "Runtime section" })).toHaveAttribute(
      "href",
      "#runtime",
    );
  });

  it("indents each heading by its depth below minDepth", () => {
    render(<Toc headings={headings} />);

    expect(screen.getByRole("link", { name: "Tasks" }).parentElement).toHaveStyle({
      "--toc-depth": "0",
    });
    expect(screen.getByRole("link", { name: "Runtime section" }).parentElement).toHaveStyle({
      "--toc-depth": "1",
    });
  });

  it("marks only the active heading with aria-current='location'", () => {
    placeHeadings({ tasks: -400, runtime: -10 });
    render(<Toc headings={headings} />);

    act(() => observers[0].trigger());

    expect(screen.getByRole("link", { name: "Runtime section" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("link", { name: "Tasks" })).not.toHaveAttribute("aria-current");
  });

  it("moves aria-current as a different heading becomes active", () => {
    placeHeadings({ tasks: -400, runtime: -10 });
    render(<Toc headings={headings} />);
    act(() => observers[0].trigger());

    placeHeadings({ tasks: -10, runtime: 500 });
    act(() => observers[0].trigger());

    expect(screen.getByRole("link", { name: "Tasks" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("link", { name: "Runtime section" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("observes only the in-range headings", () => {
    placeHeadings({ title: 0, tasks: 100, runtime: 200, gpu: 300 });
    render(<Toc headings={headings} />);

    expect(observers[0].targets.map((target) => target.id)).toEqual(["tasks", "runtime"]);
  });

  it("renders code parts in the Code component and text parts plainly", () => {
    render(
      <Toc
        headings={[
          {
            depth: 2,
            id: "runtime",
            text: "The runtime section",
            parts: [
              { type: "text", value: "The " },
              { type: "code", value: "runtime" },
              { type: "text", value: " section" },
            ],
          },
          { depth: 2, id: "tasks", text: "Tasks" },
        ]}
      />,
    );

    const rich = screen.getByRole("link", { name: "The runtime section" });
    const literal = rich.querySelector("code");
    expect(literal).toHaveTextContent("runtime");
    expect(literal?.className).toContain("code");

    expect(screen.getByRole("link", { name: "Tasks" }).querySelector("code")).toBeNull();
  });

  it("renders the landmark without links when there are no headings", () => {
    render(<Toc headings={[]} />);

    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("renders the landmark without links when every heading is out of range", () => {
    render(<Toc headings={[{ depth: 5, id: "deep", text: "Deep" }]} />);

    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("reflects the open prop for CSS-driven mobile disclosure", () => {
    const { rerender } = render(<Toc headings={headings} open={false} />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-open", "false");

    rerender(<Toc headings={headings} open />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-open", "true");
  });

  it("omits data-open when the open prop is not supplied", () => {
    render(<Toc headings={headings} />);
    expect(screen.getByRole("navigation")).not.toHaveAttribute("data-open");
  });

  it("is decoupled from the consumer's shell tokens and grid slot", () => {
    const css = readFileSync(resolve(__dirname, "./Toc.module.css"), "utf8");

    expect(css).not.toMatch(/--docs-section-nav-h/);
    expect(css).not.toMatch(/grid-column/);
    expect(css).not.toMatch(/grid-row/);
    expect(css).toMatch(/--toc-offset:\s*0px/);
    expect(css).toMatch(/top:\s*calc\(var\(--nav-h\)\s*\+\s*var\(--toc-offset\)\)/);
  });
});
