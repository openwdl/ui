import { type HTMLAttributes } from "react";
import styles from "./Pagination.module.css";

/** One end of a {@link Pagination} pair. */
export interface PaginationLink {
  /** Destination URL, already base-resolved by the caller. */
  href: string;
  /** Eyebrow above the title, e.g. "Previous" or "Older". */
  label: string;
  /** Main link text, e.g. the destination page title. */
  title: string;
}

/** Props for {@link Pagination}: native nav attributes plus the two ends. */
export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Link to the previous item; omitted at the start of a sequence. */
  prev?: PaginationLink;
  /** Link to the next item; omitted at the end of a sequence. */
  next?: PaginationLink;
  /** Accessible name for the navigation landmark (default `"Pagination"`). */
  "aria-label"?: string;
}

/**
 * Chevron shown beside a pagination title. Decorative (`aria-hidden`), so the
 * link's accessible name stays "{label} {title}".
 */
function Arrow({ direction }: { direction: "prev" | "next" }) {
  return (
    <svg
      className={styles.arrow}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={direction === "prev" ? "M15 6 9 12l6 6" : "m9 6 6 6-6 6"} />
    </svg>
  );
}

/**
 * Previous / next navigation between two adjacent items in a sequence — docs
 * pages, blog posts, tutorial steps. Laid out as a two-column grid, so a
 * missing side never drags the surviving link out of its column: a lone
 * `next` stays flush right.
 */
export function Pagination({
  prev,
  next,
  className,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  if (!prev && !next) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={[styles.pagination, className].filter(Boolean).join(" ")}
      {...props}
    >
      {prev && (
        <a href={prev.href} rel="prev" className={`${styles.link} ${styles.prev}`}>
          <span className={styles.label}>{prev.label}</span>
          <span className={styles.title}>
            <Arrow direction="prev" />
            <span className={styles.titleText}>{prev.title}</span>
          </span>
        </a>
      )}
      {next && (
        <a href={next.href} rel="next" className={`${styles.link} ${styles.next}`}>
          <span className={styles.label}>{next.label}</span>
          <span className={styles.title}>
            <span className={styles.titleText}>{next.title}</span>
            <Arrow direction="next" />
          </span>
        </a>
      )}
    </nav>
  );
}
