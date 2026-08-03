import { type ReactNode } from "react";
import { FiDownload } from "react-icons/fi";
import styles from "./DownloadButton.module.css";

/** Props for {@link DownloadButton}. */
export interface DownloadButtonProps {
  /** URL of the asset to download. */
  href: string;
  /** Suggested filename shown in the browser's save dialog. */
  filename: string;
  /** Button label content. */
  children: ReactNode;
  /** Lift the button on hover (default `false`). */
  liftOnHover?: boolean;
}

/**
 * An icon-led anchor that downloads `href` (saved as `filename`) rather than
 * navigating to it. Colors come from theme variables.
 */
export function DownloadButton({
  href,
  filename,
  children,
  liftOnHover = false,
}: DownloadButtonProps) {
  return (
    <a
      className={[styles.button, liftOnHover ? styles.lift : ""].filter(Boolean).join(" ")}
      href={href}
      download={filename}
    >
      <FiDownload aria-hidden="true" />
      {children}
    </a>
  );
}
