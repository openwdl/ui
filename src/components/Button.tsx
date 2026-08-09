import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
  forwardRef,
} from "react";
import styles from "./Button.module.css";

/** Visual style of a {@link Button}. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

/** Size of a {@link Button}. */
export type ButtonSize = "sm" | "md" | "lg";

/** Presentation props shared by both the `button` and the `a` rendering. */
interface ButtonOwnProps {
  /** Visual style (default `"primary"`). */
  variant?: ButtonVariant;
  /** Size (default `"md"`). */
  size?: ButtonSize;
  /** Decorative icon rendered before the button label. */
  leadingIcon?: ReactNode;
  /** Decorative icon rendered after the button label. */
  trailingIcon?: ReactNode;
  /** Lift the button on hover (default `false`). */
  liftOnHover?: boolean;
}

/**
 * Props for {@link Button}. A two-member discriminated union: omit `as` (or
 * pass `as="button"`) for the native button attributes, or pass `as="a"` with a
 * required `href` for a link that is styled exactly like a button. `href` is
 * barred from the button branch and `type` from the anchor branch, so neither
 * attribute can land on an element that has no meaning for it.
 */
export type ButtonProps =
  | (ButtonOwnProps &
      ButtonHTMLAttributes<HTMLButtonElement> & { as?: "button"; href?: never })
  | (ButtonOwnProps &
      Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "type"> & { as: "a"; href: string });

/**
 * A themed button. Colors come entirely from semantic CSS variables, so it
 * adapts to the active light/dark theme. Renders a `<button>` by default —
 * defaulting `type` to `"button"` to avoid accidental form submission — or an
 * `<a>` when `as="a"`, in which case no `type` attribute is emitted. Forwards
 * its ref to whichever element it renders.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const {
      as = "button",
      variant = "primary",
      size = "md",
      className,
      leadingIcon,
      trailingIcon,
      liftOnHover = false,
      children,
      ...rest
    } = props;

    const classes = [
      styles.button,
      styles[variant],
      styles[size],
      liftOnHover ? styles.lift : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const content = (
      <>
        {leadingIcon && (
          <span className={`${styles.icon} ${styles.leadingIcon}`} aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {children}
        {trailingIcon && (
          <span className={`${styles.icon} ${styles.trailingIcon}`} aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </>
    );

    if (as === "a") {
      const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
      return (
        <a ref={ref as Ref<HTMLAnchorElement>} className={classes} {...anchorProps}>
          {content}
        </a>
      );
    }

    const { type = "button", ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        className={classes}
        {...buttonProps}
      >
        {content}
      </button>
    );
  },
);
