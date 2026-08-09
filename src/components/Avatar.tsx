import { type CSSProperties, type HTMLAttributes, type ReactNode, useState } from "react";
import styles from "./Avatar.module.css";

/** Props for {@link Avatar}: native span attributes plus identity and sizing. */
export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Full name; drives the accessible name and the initials fallback. */
  name: string;
  /** Portrait URL; falls back to initials when absent or on load error. */
  src?: string;
  /** Rendered diameter in pixels (default 48). */
  size?: number;
  /** Draw an accent ring around the portrait (default false). */
  ring?: boolean;
}

/** Props for {@link AvatarGroup}: native div attributes plus overlap control. */
export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Avatars to overlap. */
  children: ReactNode;
  /** Overlap in pixels between adjacent avatars (default 14). */
  overlap?: number;
}

/**
 * Derives deterministic initials from a full name: the first letter of the
 * first whitespace-separated word joined to the first letter of the last one,
 * uppercased. `"Venkat Malladi"` becomes `"VM"`, `"Jane Q. Public"` becomes
 * `"JP"`, a single word yields a single letter, and a blank name yields `""`.
 */
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "";
  }
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * A circular portrait. Renders deterministic initials whenever no `src` is
 * given or the image fails to load, so a dead URL degrades to initials rather
 * than a broken-image icon. Both states expose `name` as their accessible
 * name — the portrait through `alt`, the fallback through `role="img"` plus
 * `aria-label` — so they are interchangeable to a screen reader.
 */
export function Avatar({
  name,
  src,
  size = 48,
  ring = false,
  className,
  style,
  ...props
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showPortrait = Boolean(src) && failedSrc !== src;

  return (
    <span
      className={[styles.avatar, ring && styles.ring, className].filter(Boolean).join(" ")}
      style={{ "--avatar-size": `${size}px`, ...style } as CSSProperties}
      role={showPortrait ? undefined : "img"}
      aria-label={showPortrait ? undefined : name}
      {...props}
    >
      {showPortrait ? (
        <img
          className={styles.portrait}
          src={src}
          alt={name}
          width={size}
          height={size}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className={styles.initials} aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}

/**
 * Overlaps a row of {@link Avatar}s into a stacked cluster. Stacking follows
 * DOM order: each avatar paints over the one before it, so the last child is
 * the fully visible one. The overlap is applied as a negative trailing margin
 * so that a wrapped row never pulls its first avatar outside the group.
 */
export function AvatarGroup({
  overlap = 14,
  className,
  style,
  children,
  ...props
}: AvatarGroupProps) {
  return (
    <div
      className={[styles.group, className].filter(Boolean).join(" ")}
      style={{ "--avatar-overlap": `${overlap}px`, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}
