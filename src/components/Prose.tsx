import { type HTMLAttributes, type ReactNode } from "react";
import styles from "./Prose.module.css";

/** Element that {@link Prose} renders as. */
export type ProseElement = "div" | "article" | "section";

/** Props for {@link Prose}: native element attributes plus the tag to render. */
export interface ProseProps extends HTMLAttributes<HTMLElement> {
  /** Element to render (default `"div"`). */
  as?: ProseElement;
  /** Long-form content, styled through descendant selectors. */
  children?: ReactNode;
}

/**
 * A typography container for long-form HTML. Renders a single element that
 * styles its descendants — headings, paragraphs, lists, links, inline code,
 * blockquotes, rules, and images — with the design system's type scale and
 * vertical rhythm.
 *
 * It deliberately does **not** style `table`, `th`, `td`, or `tbody`: tabular
 * styling belongs to `Table` / `TableScroll`, which own it in full. A renderer
 * producing both wraps its tables in `TableScroll` and its prose in `Prose`,
 * and the two never fight.
 *
 * Custom properties, all self-defaulted on the root:
 * - `--prose-scroll-offset` (`0px`) — extra offset added to `--nav-h` when an
 *   anchored `h2` / `h3` is scrolled into view. Raise it when a second sticky
 *   bar sits below the nav.
 * - `--prose-measure` (`82ch`) — the measure for running text.
 * - `--prose-wide-measure` (`52.5rem`) — the wider measure code blocks are
 *   allowed to break out to.
 */
export function Prose({ as: Tag = "div", className, ...props }: ProseProps) {
  return <Tag className={[styles.prose, className].filter(Boolean).join(" ")} {...props} />;
}
