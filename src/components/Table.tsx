import { type HTMLAttributes, type TableHTMLAttributes } from "react";
import styles from "./Table.module.css";

/** Props for {@link TableScroll}: native div attributes. */
export type TableScrollProps = HTMLAttributes<HTMLDivElement>;

/**
 * A focusable, horizontally scrollable region for wide tabular content.
 *
 * Exposed as `role="region"` with `tabIndex={0}` so keyboard-only users can
 * scroll a table that overflows its measure, and named `"Scrollable table"`
 * unless the caller supplies its own `aria-label`.
 *
 * Reach for this when you render the `<table>` yourself — a markdown renderer
 * mapping its `table` element, for instance. The region styles any `table`,
 * `th`, and `td` it contains, so the wrapped table needs no class of its own.
 * Use {@link Table} when you simply want a styled table.
 */
export function TableScroll({
  className,
  "aria-label": ariaLabel = "Scrollable table",
  ...props
}: TableScrollProps) {
  return (
    <div
      className={[styles.scroll, className].filter(Boolean).join(" ")}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      {...props}
    />
  );
}

/** Props for {@link Table}: native table attributes. */
export type TableProps = TableHTMLAttributes<HTMLTableElement>;

/**
 * A bordered data table inside a keyboard-scrollable {@link TableScroll}
 * region. Children are the caller's `<thead>` / `<tbody>`.
 *
 * `className` and every other native attribute land on the `<table>` itself;
 * `aria-label` is forwarded to the surrounding region, which names it
 * `"Scrollable table"` by default.
 */
export function Table({ className, "aria-label": ariaLabel, ...props }: TableProps) {
  return (
    <TableScroll aria-label={ariaLabel}>
      <table className={className} {...props} />
    </TableScroll>
  );
}
