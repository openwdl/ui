import { type CSSProperties, type HTMLAttributes } from "react";
import { Code } from "./Code";
import { useActiveHeading } from "../lib/useActiveHeading";
import styles from "./Toc.module.css";

/** One segment of a heading's rendered text. */
export type TocHeadingPart = {
  /** Whether the segment is plain prose or an inline code literal. */
  type: "text" | "code";
  /** The segment's text. */
  value: string;
};

/** A single heading entry in a {@link Toc}. */
export interface TocHeading {
  /** Heading level. */
  depth: number;
  /** Target element id, used for the anchor href and scroll-spy. */
  id: string;
  /** Plain-text heading label. */
  text: string;
  /** Optional rich segments; `code` parts render in the kit `Code` component. */
  parts?: TocHeadingPart[];
}

/** Props for {@link Toc}: native element attributes plus the heading list. */
export interface TocProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Headings extracted from the current page, in document order. */
  headings: TocHeading[];
  /** Accessible name for the landmark (default "On this page"). */
  label?: string;
  /** Lowest depth to include (default 2). */
  minDepth?: number;
  /** Highest depth to include (default 3). */
  maxDepth?: number;
  /** When provided, sets `data-open` for CSS-driven mobile visibility. */
  open?: boolean;
}

/**
 * Sticky "On this page" table of contents rendered from a page's headings,
 * with scroll-spy marking the current section via `aria-current="location"`.
 *
 * The component styles itself but does not place itself: give it a grid slot,
 * column, or sidebar from the consuming layout. It sticks below the global
 * navbar (`--nav-h`); to clear any additional fixed chrome, set the
 * self-defaulted `--toc-offset` custom property on the element itself, e.g.
 * `<Toc style={{ "--toc-offset": "3rem" }} … />`.
 */
export function Toc({
  headings,
  label = "On this page",
  minDepth = 2,
  maxDepth = 3,
  open,
  className,
  ...props
}: TocProps) {
  const visible = headings.filter(
    (heading) => heading.depth >= minDepth && heading.depth <= maxDepth,
  );
  const activeId = useActiveHeading(visible.map((heading) => heading.id));

  return (
    <nav
      aria-label={label}
      className={[styles.toc, className].filter(Boolean).join(" ")}
      data-open={open !== undefined ? String(open) : undefined}
      {...props}
    >
      {visible.length > 0 && (
        <>
          <div className={styles.label}>{label}</div>
          <ul className={styles.list}>
            {visible.map((heading) => (
              <li
                key={heading.id}
                className={styles.item}
                style={{ "--toc-depth": heading.depth - minDepth } as CSSProperties}
              >
                <a
                  href={`#${heading.id}`}
                  className={styles.link}
                  aria-current={heading.id === activeId ? "location" : undefined}
                >
                  {heading.parts?.map((part, index) =>
                    part.type === "code" ? (
                      <Code key={index} className={styles.codeLiteral}>
                        {part.value}
                      </Code>
                    ) : (
                      <span key={index}>{part.value}</span>
                    ),
                  ) ?? heading.text}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </nav>
  );
}
