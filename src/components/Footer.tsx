import { type HTMLAttributes, type ReactNode, useId } from "react";
import { FaSlack } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { OpenWdlLogo } from "./OpenWdlLogo";
import styles from "./Footer.module.css";

/** A single link inside a {@link FooterColumn}. */
interface FooterLink {
  /** Visible link text. */
  label: string;
  /** Link destination. */
  href: string;
  /** Show an external-destination indicator. */
  external?: boolean;
}

/** A labelled column of links rendered in the footer navigation. */
interface FooterColumn {
  /** Column heading. */
  heading: string;
  /** Ordered list of links rendered beneath the heading. */
  links: FooterLink[];
}

/** An icon-led action in the footer community banner. */
interface FooterAction extends FooterLink {
  /** Decorative icon rendered before the label. */
  icon?: ReactNode;
}

/** Content for the footer community banner. */
interface FooterCTA {
  /** Primary participation message. */
  heading: ReactNode;
  /** Supporting message below the heading. */
  description?: ReactNode;
  /** Community actions rendered beside the message. */
  actions: FooterAction[];
}

interface FooterBaseProps extends HTMLAttributes<HTMLElement> {
  /** Optional community banner. */
  cta?: FooterCTA;
  /** Brand mark rendered in the directory body. */
  logo?: ReactNode;
  /** Where the brand mark links (default `"/"`). */
  logoHref?: string;
  /** Short descriptor rendered below the logo. */
  tagline?: ReactNode;
  /** Link columns in the directory body. */
  columns?: FooterColumn[];
  /** Copyright notice rendered in the bottom bar. */
  copyright?: ReactNode;
  /** Optional consumer-specific legal content in the bottom bar. */
  legal?: ReactNode;
}

function ExternalIcon() {
  return (
    <svg
      className={styles.externalIcon}
      width="0.85em"
      height="0.85em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

/**
 * A full-width footer with an optional community banner, brand directory, and
 * legal bar. Each zone aligns to the shared maximum content width.
 */
function FooterBase({
  cta,
  logo,
  logoHref = "/",
  tagline,
  columns,
  copyright,
  legal,
  className,
  ...props
}: FooterBaseProps) {
  const hasBody = Boolean(logo || tagline || columns?.length);
  const columnIdBase = useId();

  return (
    <footer className={[styles.footer, className].filter(Boolean).join(" ")} {...props}>
      {cta && (
        <div className={styles.ctaZone}>
          <div className={[styles.inner, styles.cta].join(" ")}>
            <div className={styles.ctaCopy}>
              <p className={styles.ctaHeading}>{cta.heading}</p>
              {cta.description && <p className={styles.ctaDescription}>{cta.description}</p>}
            </div>
            {cta.actions.length > 0 && (
              <div className={styles.ctaActions}>
                {cta.actions.map((action) => (
                  <a key={action.href} href={action.href} className={styles.ctaAction}>
                    {action.icon && <span className={styles.actionIcon}>{action.icon}</span>}
                    <span>{action.label}</span>
                    {action.external && <ExternalIcon />}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {hasBody && (
        <div className={styles.bodyZone}>
          <div className={[styles.inner, styles.body].join(" ")}>
            <div className={styles.brand}>
              {logo && (
                <a href={logoHref} className={styles.logoLink} aria-label="OpenWDL home">
                  {logo}
                </a>
              )}
              {tagline && <p className={styles.tagline}>{tagline}</p>}
            </div>

            {columns?.length ? (
              <nav className={styles.nav} aria-label="Footer navigation">
                {columns.map((column) => {
                  // Naming each list after its heading is what keeps repeated
                  // link labels distinguishable — the footer legitimately has
                  // two "Brand" links (the repository and the brand site), and
                  // without this they are two identical links to a screen
                  // reader. See WCAG 2.4.4.
                  const headingId = `${columnIdBase}-${column.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
                  return (
                    <div key={column.heading} className={styles.column}>
                      <p className={styles.columnHeading} id={headingId}>{column.heading}</p>
                      <ul className={styles.columnList} aria-labelledby={headingId}>
                        {column.links.map((link) => (
                          <li key={link.href}>
                            <a href={link.href} className={styles.navLink}>
                              <span>{link.label}</span>
                              {link.external && <ExternalIcon />}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </nav>
            ) : null}
          </div>
        </div>
      )}

      {(copyright || legal) && (
        <div className={styles.bottomZone}>
          <div className={[styles.inner, styles.bottom].join(" ")}>
            {copyright && <span>{copyright}</span>}
            {legal && <span className={styles.legal}>{legal}</span>}
          </div>
        </div>
      )}
    </footer>
  );
}

const SLACK_INVITE =
  "https://join.slack.com/t/openwdl/shared_invite/zt-ctmj4mhf-cFBNgziCW88SvbhlHysZHA";

const COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Home", href: "https://openwdl.org", external: true },
      { label: "Docs", href: "https://openwdl.org/docs/", external: true },
      { label: "Blog", href: "https://openwdl.org/blog/", external: true },
      { label: "Community", href: "https://openwdl.org/community/", external: true },
    ],
  },
  {
    heading: "Repositories",
    links: [
      { label: "Specification", href: "https://github.com/openwdl/wdl", external: true },
      { label: "Governance", href: "https://github.com/openwdl/governance", external: true },
      { label: "Brand", href: "https://github.com/openwdl/brand", external: true },
    ],
  },
  {
    heading: "Other",
    links: [
      { label: "Brand", href: "https://brand.openwdl.org", external: true },
    ],
  },
  {
    heading: "Contact",
    links: [
      { label: "Slack", href: SLACK_INVITE, external: true },
    ],
  },
];

/** Props for the canonical OpenWDL {@link Footer}. */
export interface FooterProps
  extends Omit<FooterBaseProps, "cta" | "tagline" | "columns" | "copyright"> {
  /** Optional brand mark; defaults to the full OpenWDL lockup. */
  logo?: ReactNode;
}

/** Canonical footer shared by OpenWDL sites. */
export function Footer({
  logo = <OpenWdlLogo height={28} />,
  logoHref = "https://openwdl.org",
  ...props
}: FooterProps) {
  return (
    <FooterBase
      {...props}
      logo={logo}
      logoHref={logoHref}
      tagline="An open standard for human-readable and writable workflow descriptions."
      cta={{
        heading: "Build workflows in the open.",
        description: "Join the OpenWDL community and help evolve the standard.",
        actions: [
          {
            label: "Join Slack",
            href: SLACK_INVITE,
            icon: <FaSlack aria-hidden="true" />,
            external: true,
          },
          {
            label: "Follow on GitHub",
            href: "https://github.com/openwdl",
            icon: <SiGithub aria-hidden="true" />,
            external: true,
          },
        ],
      }}
      columns={COLUMNS}
      copyright={`© ${new Date().getFullYear()} The OpenWDL Developers.`}
    />
  );
}
