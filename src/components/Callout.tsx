import { type HTMLAttributes, type ReactNode } from "react";
import { FiAlertTriangle, FiInfo, FiXOctagon, FiZap } from "react-icons/fi";
import type { IconType } from "react-icons";
import styles from "./Callout.module.css";

/** Kind of {@link Callout}, which sets its color, icon, and default title. */
export type CalloutVariant = "note" | "tip" | "warning" | "danger";

/** Props for {@link Callout}: native div attributes plus variant and title. */
export interface CalloutProps extends HTMLAttributes<HTMLDivElement> {
  /** Kind of callout (default `"note"`). */
  variant?: CalloutVariant;
  /** Heading text; defaults to a per-variant label. */
  title?: string;
  /** Body content. */
  children?: ReactNode;
}

const META: Record<CalloutVariant, { icon: IconType; title: string }> = {
  note: { icon: FiInfo, title: "Note" },
  tip: { icon: FiZap, title: "Tip" },
  warning: { icon: FiAlertTriangle, title: "Warning" },
  danger: { icon: FiXOctagon, title: "Danger" },
};

/**
 * A highlighted admonition box (note / tip / warning / danger) for docs and
 * long-form content. Tinted with the matching semantic status color and edged
 * with a hairline in the same hue, so the shape holds without a heavy rail.
 */
export function Callout({ variant = "note", title, className, children, ...props }: CalloutProps) {
  const meta = META[variant];
  const Icon = meta.icon;
  return (
    <div className={[styles.callout, styles[variant], className].filter(Boolean).join(" ")} {...props}>
      <div className={styles.header}>
        <span className={styles.icon} aria-hidden="true"><Icon /></span>
        <span className={styles.title}>{title ?? meta.title}</span>
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
