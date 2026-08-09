import { act, renderHook } from "@testing-library/react";
import { useActiveHeading } from "./useActiveHeading";

let observers: FakeIntersectionObserver[] = [];

/** Records what the hook observed and lets a test fire the callback by hand. */
class FakeIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: readonly number[] = [];
  readonly targets: Element[] = [];
  disconnected = false;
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
  disconnect() {
    this.disconnected = true;
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  /** Simulates a scroll: the hook re-reads element rects, not the entries. */
  trigger() {
    this.callback([], this);
  }
}

// Unchecked cast: jsdom ships no IntersectionObserver, so these tests own the
// global and must also be able to remove it again.
const globalObserverHost = globalThis as {
  IntersectionObserver?: typeof globalThis.IntersectionObserver;
};

/** Creates or repositions heading elements with viewport-relative top edges. */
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

describe("useActiveHeading", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    observers = [];
    globalObserverHost.IntersectionObserver = FakeIntersectionObserver;
  });

  afterEach(() => {
    globalObserverHost.IntersectionObserver = undefined;
  });

  it("returns null when none of the ids resolve to elements", () => {
    const { result } = renderHook(() => useActiveHeading(["missing"]));
    expect(result.current).toBeNull();
  });

  it("returns null for an empty id list and observes nothing", () => {
    const { result } = renderHook(() => useActiveHeading([]));

    expect(result.current).toBeNull();
    expect(observers).toHaveLength(0);
  });

  it("activates the first heading before any observer callback fires", () => {
    placeHeadings({ intro: 0, usage: 400 });
    const { result } = renderHook(() => useActiveHeading(["intro", "usage"]));

    expect(result.current).toBe("intro");
  });

  it("observes every resolved heading with the default root margin", () => {
    placeHeadings({ intro: 0, usage: 400 });
    renderHook(() => useActiveHeading(["intro", "usage"]));

    expect(observers[0].targets.map((target) => target.id)).toEqual(["intro", "usage"]);
    expect(observers[0].rootMargin).toBe("-16px 0px -70% 0px");
  });

  it("accepts a custom root margin", () => {
    placeHeadings({ intro: 0 });
    renderHook(() => useActiveHeading(["intro"], { rootMargin: "-64px 0px -50% 0px" }));

    expect(observers[0].rootMargin).toBe("-64px 0px -50% 0px");
  });

  it("activates the heading that has scrolled past the activation line", () => {
    placeHeadings({ intro: -500, usage: -10, api: 600 });
    const { result } = renderHook(() => useActiveHeading(["intro", "usage", "api"]));

    act(() => observers[0].trigger());

    expect(result.current).toBe("usage");
  });

  it("updates when a different heading crosses the activation line", () => {
    placeHeadings({ intro: -500, usage: -10, api: 600 });
    const { result } = renderHook(() => useActiveHeading(["intro", "usage", "api"]));

    act(() => observers[0].trigger());
    expect(result.current).toBe("usage");

    placeHeadings({ usage: -400, api: -5 });
    act(() => observers[0].trigger());

    expect(result.current).toBe("api");
  });

  it("keeps the first heading active while nothing has crossed the line", () => {
    placeHeadings({ intro: 300, usage: 700 });
    const { result } = renderHook(() => useActiveHeading(["intro", "usage"]));

    act(() => observers[0].trigger());

    expect(result.current).toBe("intro");
  });

  it("re-observes when the id list changes", () => {
    placeHeadings({ intro: -10, usage: 400, api: 800 });
    const { result, rerender } = renderHook(({ ids }) => useActiveHeading(ids), {
      initialProps: { ids: ["intro", "usage"] as string[] },
    });
    expect(observers).toHaveLength(1);

    rerender({ ids: ["api"] });

    expect(observers).toHaveLength(2);
    expect(observers[0].disconnected).toBe(true);
    expect(observers[1].targets.map((target) => target.id)).toEqual(["api"]);
    expect(result.current).toBe("api");
  });

  it("does not re-observe when an equivalent id list is passed again", () => {
    placeHeadings({ intro: 0, usage: 400 });
    const { rerender } = renderHook(({ ids }) => useActiveHeading(ids), {
      initialProps: { ids: ["intro", "usage"] as string[] },
    });

    rerender({ ids: ["intro", "usage"] });

    expect(observers).toHaveLength(1);
  });

  it("disconnects the observer on unmount", () => {
    placeHeadings({ intro: 0 });
    const { unmount } = renderHook(() => useActiveHeading(["intro"]));
    expect(observers[0].disconnected).toBe(false);

    unmount();

    expect(observers[0].disconnected).toBe(true);
  });

  it("does not throw when IntersectionObserver is unavailable", () => {
    globalObserverHost.IntersectionObserver = undefined;
    placeHeadings({ intro: 0, usage: 400 });

    const { result, unmount } = renderHook(() => useActiveHeading(["intro", "usage"]));

    expect(result.current).toBe("intro");
    expect(observers).toHaveLength(0);
    expect(() => unmount()).not.toThrow();
  });
});
