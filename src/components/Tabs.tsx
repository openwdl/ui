import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Tabs.module.css";

/** A single tab and the content it reveals. */
export interface TabItem {
  /** Stable id; defaults to a generated one. */
  id?: string;
  /** Visible tab label. */
  label: string;
  /** Panel content. */
  content: ReactNode;
}

/** Props for {@link Tabs}: native div attributes plus the tab set and initial selection. */
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Tabs to render, in visual order. */
  items: TabItem[];
  /** Index selected on first render, clamped into range (default `0`). */
  defaultIndex?: number;
  /** Prefix for the generated tab and panel ids (default: a `useId()` value). */
  idPrefix?: string;
  /** Accessible name for the tablist. */
  "aria-label"?: string;
}

/** Clamps a tab index into `[0, length - 1]`, or `-1` when there are no tabs. */
function clampIndex(index: number, length: number): number {
  if (length === 0) return -1;
  if (!Number.isFinite(index)) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), length - 1);
}

/**
 * An uncontrolled tab group implementing the WAI-ARIA tabs pattern: a roving
 * `tabIndex` tablist with ArrowLeft/ArrowRight/Home/End support, per-instance
 * unique ids, and one visible panel at a time.
 */
export function Tabs({
  items,
  defaultIndex = 0,
  idPrefix,
  className,
  "aria-label": ariaLabel,
  ...props
}: TabsProps) {
  const generatedPrefix = useId();
  const prefix = idPrefix ?? generatedPrefix;
  const [selected, setSelected] = useState(() => clampIndex(defaultIndex, items.length));
  const tablistRef = useRef<HTMLDivElement>(null);

  // Re-clamp on every render so a shrinking `items` array can never select past the end.
  const activeIdx = clampIndex(selected, items.length);

  const moveFocus = (next: number) => {
    setSelected(next);
    const els = tablistRef.current?.querySelectorAll<HTMLElement>("[role='tab']");
    els?.[next]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent, idx: number) => {
    const len = items.length;
    if (len === 0) return;
    if (e.key === "ArrowRight") { e.preventDefault(); moveFocus((idx + 1) % len); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); moveFocus((idx - 1 + len) % len); }
    else if (e.key === "Home") { e.preventDefault(); moveFocus(0); }
    else if (e.key === "End") { e.preventDefault(); moveFocus(len - 1); }
  };

  return (
    <div className={[styles.tabs, className].filter(Boolean).join(" ")} {...props}>
      <div role="tablist" ref={tablistRef} aria-label={ariaLabel} className={styles.tablist}>
        {items.map((item, idx) => {
          const key = item.id ?? String(idx);
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={`${prefix}-tab-${key}`}
              aria-selected={idx === activeIdx}
              aria-controls={`${prefix}-panel-${key}`}
              tabIndex={idx === activeIdx ? 0 : -1}
              className={styles.tab}
              onClick={() => setSelected(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, idx) => {
        const key = item.id ?? String(idx);
        return (
          <div
            key={key}
            role="tabpanel"
            id={`${prefix}-panel-${key}`}
            aria-labelledby={`${prefix}-tab-${key}`}
            tabIndex={idx === activeIdx ? 0 : -1}
            className={styles.panel}
            hidden={idx !== activeIdx}
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
