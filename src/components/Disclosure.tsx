import { useState, type HTMLAttributes, type ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";
import styles from "./Disclosure.module.css";

/**
 * Shared props for {@link Disclosure}, common to both the controlled and the
 * uncontrolled form. Native div attributes pass through to the root element;
 * `onToggle` is omitted because it names the disclosure callback instead of
 * the DOM `toggle` event.
 */
interface DisclosureBase extends Omit<HTMLAttributes<HTMLDivElement>, "onToggle"> {
  /** ID of the controlled region, used for `aria-controls` and the panel. */
  controlsId: string;
  /** Trigger button label. */
  label: string;
  /**
   * Content to show/hide inside the inline panel. Optional: when omitted the
   * component renders only the toggle button (for referencing an external
   * element via `controlsId`).
   */
  children?: ReactNode;
}

/**
 * Props for {@link Disclosure}.
 *
 * Two exclusive modes:
 * - **Uncontrolled** (default): omit both `open` and `onToggle`; the component
 *   manages its own open/closed state.
 * - **Controlled**: supply both `open` (required) and `onToggle` (required);
 *   the parent owns state. TypeScript enforces that `open` cannot be provided
 *   without `onToggle`.
 */
export type DisclosureProps =
  | (DisclosureBase & { open?: never; onToggle?: never })
  | (DisclosureBase & { open: boolean; onToggle: () => void });

/**
 * Disclosure widget: a native button with `aria-expanded` / `aria-controls`
 * that reveals its children inline. Supports both uncontrolled (internal
 * state) and controlled (`open` + `onToggle` props) modes. Renders
 * unconditionally at every breakpoint; visibility policy belongs to the
 * consumer.
 */
export function Disclosure({
  controlsId,
  label,
  className,
  children,
  open: controlledOpen,
  onToggle,
  ...props
}: DisclosureProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalOpen((o) => !o);
    }
  };

  return (
    <div className={[styles.disclosure, className].filter(Boolean).join(" ")} {...props}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={controlsId}
        className={styles.toggle}
        onClick={handleToggle}
      >
        {label}
        <span className={[styles.chevron, open && styles.chevronOpen].filter(Boolean).join(" ")} aria-hidden="true">
          <FiChevronDown />
        </span>
      </button>
      {children !== undefined && (
        <div id={controlsId} hidden={!open} className={styles.panel}>
          {children}
        </div>
      )}
    </div>
  );
}
