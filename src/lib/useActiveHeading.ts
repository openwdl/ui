import { useEffect, useState } from "react";

/**
 * Default `IntersectionObserver` root margin. The negative top inset is the
 * activation line (16px below the viewport top); the -70% bottom inset keeps
 * the "current" heading pinned to the upper band of the viewport.
 */
const DEFAULT_ROOT_MARGIN = "-16px 0px -70% 0px";

/**
 * Distance (in px) from the viewport top at which a heading becomes current,
 * derived from the root margin's top inset so both stay in sync. Non-px top
 * insets (e.g. percentages) fall back to the viewport top.
 */
function activationLineOf(rootMargin: string): number {
  const match = /^\s*(-?\d*\.?\d+)px/.exec(rootMargin);
  if (!match) return 0;
  const top = Number.parseFloat(match[1]);
  return Number.isFinite(top) ? -top : 0;
}

/**
 * Scroll-spy that reports which of the given heading ids is currently active.
 *
 * The elements are looked up by id in the document, so the ids must match
 * rendered anchors. An `IntersectionObserver` is used purely as a scroll
 * trigger: on every callback the hook picks the last heading whose top edge
 * sits at or above the activation line, which keeps the active entry stable
 * while scrolling through a long section.
 *
 * Safe to call during server rendering and in DOM-less test environments: the
 * lookup happens in an effect, and the hook no-ops (leaving the first heading
 * active) when `IntersectionObserver` is unavailable.
 *
 * @param ids - Heading element ids in document order.
 * @param options - Optional settings.
 * @param options.rootMargin - `IntersectionObserver` root margin; its top
 *   inset also sets the activation line. Defaults to `"-16px 0px -70% 0px"`.
 * @returns The active heading id, or `null` when none of the ids resolve.
 */
export function useActiveHeading(
  ids: readonly string[],
  options?: { rootMargin?: string },
): string | null {
  const rootMargin = options?.rootMargin ?? DEFAULT_ROOT_MARGIN;
  const key = ids.join("\n");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = key
      .split("\n")
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) {
      setActiveId(null);
      return;
    }

    setActiveId(elements[0].id);
    if (typeof IntersectionObserver === "undefined") return;

    const activationLine = activationLineOf(rootMargin);
    const updateActiveHeading = () => {
      let nextId = elements[0].id;
      for (const element of elements) {
        if (element.getBoundingClientRect().top > activationLine) break;
        nextId = element.id;
      }
      setActiveId(nextId);
    };

    const observer = new IntersectionObserver(updateActiveHeading, { rootMargin });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [key, rootMargin]);

  return activeId;
}
