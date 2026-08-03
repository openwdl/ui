import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { FiArrowRight } from "react-icons/fi";
import { SiGithub } from "react-icons/si";
import { OpenWdlLogo } from "./OpenWdlLogo";
import styles from "./NavBar.module.css";

/** Canonical destination that can be marked as the current page. */
export type NavBarActive = "community" | "docs" | "blog";

/** Props for the canonical OpenWDL {@link NavBar}. */
export interface NavBarProps extends HTMLAttributes<HTMLElement> {
  /** Optional brand mark; defaults to the full OpenWDL lockup. */
  logo?: ReactNode;
  /** Current canonical destination. */
  active?: NavBarActive;
  /** Root-relative deployment base for internal destinations. */
  baseHref?: string;
  /** Stick to the top with a frosted backdrop (default `true`). */
  sticky?: boolean;
}

const DESTINATIONS = [
  { key: "docs", label: "Docs", path: "docs/" },
  { key: "blog", label: "Blog", path: "blog/" },
  { key: "community", label: "Community", path: "community/" },
  { key: "registry", label: "Modules", href: "https://registry.openwdl.org" },
] as const;

function normalizeBaseHref(baseHref: string) {
  return `${baseHref.replace(/\/+$/, "")}/`;
}

function assignRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

/**
 * Canonical responsive OpenWDL header. On narrow screens the primary
 * navigation becomes an accessible menu.
 */
export const NavBar = forwardRef<HTMLElement, NavBarProps>(function NavBar(
  {
    logo = <OpenWdlLogo height={24} />,
    active,
    baseHref = "/",
    sticky = true,
    className,
    onBlur,
    ...props
  },
  forwardedRef,
) {
  const base = normalizeBaseHref(baseHref);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationId = useId();
  const navigationRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const setHeaderRef = useCallback((node: HTMLElement | null) => {
    assignRef(forwardedRef, node);
  }, [forwardedRef]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    const isInsideMenuRegion = (target: EventTarget | null) =>
      target instanceof Node
      && (navigationRef.current?.contains(target) || menuButtonRef.current?.contains(target));

    // Pointer/touch interactions can land on non-focusable content (plain
    // text, images, background elements) that never fires a blur event, so
    // the menu needs its own outside-interaction check independent of focus.
    const handlePointerDown = (event: PointerEvent) => {
      if (isInsideMenuRegion(event.target)) return;
      setMenuOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    onBlur?.(event);
    if (!menuOpen) return;

    const next = event.relatedTarget;
    if (
      next instanceof Node
      && (navigationRef.current?.contains(next) || menuButtonRef.current?.contains(next))
    ) {
      return;
    }
    setMenuOpen(false);
  };

  const closeFromLink = (event: React.MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  };

  return (
    <header
      ref={setHeaderRef}
      className={[styles.nav, sticky ? styles.sticky : "", className].filter(Boolean).join(" ")}
      onBlur={handleBlur}
      {...props}
    >
      <div className={styles.inner}>
        {logo && (
          <a href={base} className={styles.brand} aria-label="OpenWDL home">
            {logo}
          </a>
        )}

        <nav
          ref={navigationRef}
          id={navigationId}
          data-nav-panel=""
          className={[styles.navigation, menuOpen ? styles.open : ""].filter(Boolean).join(" ")}
          aria-label="Primary navigation"
          onClick={closeFromLink}
        >
          {DESTINATIONS.map((destination) => {
            const href = "path" in destination
              ? `${base}${destination.path}`
              : destination.href;
            const isCurrent =
              "path" in destination && destination.key === active;

            return (
              <a
                key={destination.key}
                href={href}
                className={styles.navLink}
                aria-current={isCurrent ? "page" : undefined}
              >
                {destination.label}
              </a>
            );
          })}
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.utilities}>
            <a href="https://github.com/openwdl">
              <SiGithub aria-hidden="true" />
              <span className={styles.githubLabel}>OpenWDL on GitHub</span>
            </a>
          </span>
        </nav>

        <a href={`${base}get-started/`} className={styles.action}>
          <span>Get started</span>
          <span className={styles.actionIcon} aria-hidden="true">
            <FiArrowRight />
          </span>
        </a>

        <button
          ref={menuButtonRef}
          type="button"
          data-nav-toggle=""
          className={styles.menuButton}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls={navigationId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
});
