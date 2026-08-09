import type { HTMLAttributes, ImgHTMLAttributes } from "react";
import type { LogoVariant } from "../lib/logoVariant";
import fullTealWhite from "../assets/full-cyan-logo-white-text.svg";
import fullTealBlack from "../assets/full-cyan-logo-black-text.svg";
import fullWhite from "../assets/full-logo-white.svg";
import fullBlack from "../assets/full-logo-black.svg";
import markTeal from "../assets/logo-cyan.svg";
import markWhite from "../assets/logo-white.svg";
import markBlack from "../assets/logo-black.svg";
import iconAsset from "../assets/icon.svg";
import styles from "./OpenWdlLogo.module.css";

export type { LogoVariant };

/** Which piece of the brand artwork to draw: the full lockup or the bare mark. */
export type LogoMark = "full" | "icon";

/** Props for {@link OpenWdlLogo}: native image attributes plus brand options. */
export interface OpenWdlLogoProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "height"> {
  /** Rendered height in CSS pixels (default `24`); width follows the aspect ratio. */
  height?: number;
  /** Artwork variant; omit to let CSS derive it from the active theme. */
  variant?: LogoVariant;
  /** Full wordmark lockup or the standalone mark (default `"full"`). */
  mark?: LogoMark;
  /** Accessible name for the logo (default `"OpenWDL"`). */
  alt?: string;
}

/**
 * The 512x512 favicon / profile-image asset, as an inlined data URL.
 *
 * It bakes in an opaque `#0A0C12` background rect, so it is never used inline
 * by {@link OpenWdlLogo}; reach for it when a square, self-contained mark is
 * required (favicon, app icon, social avatar).
 */
export const openWdlIconAsset: string = iconAsset;

/**
 * Asset for every variant/mark pair.
 *
 * The standalone mark has no wordmark to recolor, so both teal variants share
 * `logo-cyan.svg`. {@link openWdlIconAsset} is deliberately absent: its opaque
 * background makes it unusable inline.
 */
const ASSETS: Record<LogoVariant, Record<LogoMark, string>> = {
  "teal-white": { full: fullTealWhite, icon: markTeal },
  "teal-black": { full: fullTealBlack, icon: markTeal },
  white: { full: fullWhite, icon: markWhite },
  black: { full: fullBlack, icon: markBlack },
};

/**
 * The OpenWDL logo.
 *
 * With no `variant`, the artwork follows the active theme in pure CSS: both
 * candidate images are rendered and `[data-theme="light"]` swaps which one is
 * displayed. That keeps the logo correct in themed and unthemed hosts alike,
 * with no JavaScript, no provider, and no flash on hydration. Pass `variant`
 * explicitly when the surrounding surface does not follow the theme — a teal
 * hero, a printed sheet, a partner's page.
 */
export function OpenWdlLogo({
  height = 24,
  variant,
  mark = "full",
  alt = "OpenWDL",
  className,
  ...props
}: OpenWdlLogoProps) {
  if (variant) {
    return (
      <img
        src={ASSETS[variant][mark]}
        alt={alt}
        height={height}
        className={[styles.logo, className].filter(Boolean).join(" ")}
        {...props}
      />
    );
  }

  const onDark = ASSETS["teal-white"][mark];
  const onLight = ASSETS["teal-black"][mark];

  // The standalone mark is theme-independent; rendering it twice would be two
  // network requests and a redundant wrapper.
  if (onDark === onLight) {
    return (
      <img
        src={onDark}
        alt={alt}
        height={height}
        className={[styles.logo, className].filter(Boolean).join(" ")}
        {...props}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={alt}
      className={[styles.auto, className].filter(Boolean).join(" ")}
      {...(props as HTMLAttributes<HTMLSpanElement>)}
    >
      <img src={onDark} alt="" aria-hidden="true" height={height} className={[styles.logo, styles.onDark].join(" ")} />
      <img src={onLight} alt="" aria-hidden="true" height={height} className={[styles.logo, styles.onLight].join(" ")} />
    </span>
  );
}
