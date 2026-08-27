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
export type NavBarActive = "docs" | "blog";

/** Props for the canonical OpenWDL {@link NavBar}. */
export interface NavBarProps extends HTMLAttributes<HTMLElement> {
  /** Optional brand mark; defaults to the full OpenWDL lockup. */
  logo?: ReactNode;
  /** Current canonical destination. */
  active?: NavBarActive;
  /** Base URL for canonical destinations (default `"https://openwdl.org/"`). */
  baseHref?: string;
  /** Stick to the top with a frosted backdrop (default `true`). */
  sticky?: boolean;
}

const DESTINATIONS = [
  { key: "docs", label: "Documentation", path: "docs/" },
  { key: "blog", label: "Blog", path: "blog/" },
] as const;

/**
 * The primary call to action resolves into the documentation quickstart rather
 * than a separate landing page: the shared goal across OpenWDL sites is getting
 * a newcomer to a running workflow, and that tutorial is where it happens.
 */
const GET_STARTED_PATH = "docs/start/your-first-workflow/";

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
    baseHref = "https://openwdl.org/",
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
          {DESTINATIONS.map((destination) => (
            <a
              key={destination.key}
              href={`${base}${destination.path}`}
              className={styles.navLink}
              aria-current={destination.key === active ? "page" : undefined}
            >
              {destination.label}
            </a>
          ))}
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.utilities}>
            <a href="https://github.com/openwdl">
              <SiGithub aria-hidden="true" />
              <span className={styles.githubLabel}>OpenWDL on GitHub</span>
            </a>
          </span>
        </nav>

        <a href={`${base}${GET_STARTED_PATH}`} className={styles.action}>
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
