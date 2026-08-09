/*
 * The teal and cool-gray primitive ramps. Declared as standalone consts so the
 * semantic roles below can reference a shade by name instead of re-typing a
 * hex literal — the same indirection `theme.css` gets from `var(--gray-900)`.
 */
const teal = {
  900: "#205b69", 800: "#29778a", 700: "#3599b2", 600: "#44c5e4",
  500: "#4bd8fa", 400: "#6fe0fb", 300: "#86e5fc", 200: "#acedfd",
  100: "#c7f3fd", 50: "#edfbff",
} as const;

const gray = {
  900: "#0a0c12", 800: "#0d0f16", 700: "#10131c", 600: "#171b26",
  500: "#242833", 400: "#3a3f4a", 300: "#696e7a", 200: "#9497a1",
  100: "#c7c8cb", 50: "#e8e8e9",
} as const;

/**
 * Design-token values, mirroring the CSS custom properties in `theme.css`. Use
 * for programmatic styling (inline styles, canvas/SVG, charts) where CSS
 * variables are not convenient.
 *
 * This object and `theme.css` cannot drift: `tokens.test.ts` parses the
 * stylesheet and asserts that every custom property it declares has a matching
 * entry here with an equal value, and vice versa. Adding a custom property to
 * `theme.css` without adding it here fails the suite.
 */
export const tokens = {
  /** Primitive color ramps. Prefer a {@link tokens.semantic} role over a raw shade. */
  color: {
    teal,
    gray,
  },
  /** Font stacks (`--font-sans`, `--font-mono`). */
  font: {
    sans: '"Public Sans", system-ui, sans-serif',
    mono: '"Martian Mono", ui-monospace, monospace',
  },
  /** Corner radii. `md` is the unsuffixed `--radius` default. */
  radius: {
    /** `--radius-control`: inputs, buttons, and other small controls. */
    control: "4px",
    /** `--radius-sm`: chips, badges, inline code. */
    sm: "6px",
    /** `--radius`: the default surface radius (cards, callouts). */
    md: "8px",
    /** `--radius-lg`: large panels and media. */
    lg: "14px",
  },
  /** Control interaction timings and easing (`--motion-control-*`). */
  motion: {
    /** `--motion-control-duration`: hover/leave transition length. */
    controlDuration: "190ms",
    /** `--motion-control-delay`: dwell before a hover effect commits. */
    controlDelay: "45ms",
    /** `--motion-control-ease`: shared easing curve for control transitions. */
    controlEase: "cubic-bezier(.22, 1, .36, 1)",
    /** `--motion-control-press-duration`: snappier timing for the active state. */
    controlPressDuration: "80ms",
    /** `--motion-control-lift`: resting translate-Y of a liftable control. */
    controlLift: "0px",
    /** `--motion-control-lift-distance`: translate-Y a control lifts to on hover. */
    controlLiftDistance: "-2px",
  },
  /** Page-frame measurements. */
  layout: {
    /** `--maxw`: outer page gutter width. */
    maxw: "75rem",
    /** `--content-w`: measure of a prose column. */
    contentW: "51.25rem",
    /** `--sidebar-w`: primary navigation sidebar. */
    sidebarW: "16.25rem",
    /** `--toc-w`: table-of-contents rail. */
    tocW: "12.5rem",
    /** `--nav-h`: fixed top-nav height. */
    navH: "3.3125rem",
    /** `--space`: base spacing step. */
    space: "1.5rem",
  },
  /** Stacking order for the three floating layers. */
  zIndex: {
    /** `--z-nav`: the sticky top nav. */
    nav: 10,
    /** `--z-overlay`: modals, drawers, and their scrims. */
    overlay: 1000,
    /** `--z-toast`: transient notifications, above everything. */
    toast: 1100,
  },
  /**
   * The twelve semantic color roles, resolved per theme. Every value is the
   * literal color the browser computes, so these are safe to hand to a canvas
   * or an SVG `fill` where `var()` is unavailable.
   *
   * One exception: `light.chromeBorder` is a `color-mix()` in `theme.css` and
   * has no static hex, so it is stored as the CSS expression string. It is only
   * usable in a CSS context (`style={{ borderColor: … }}` is fine; a canvas
   * `strokeStyle` is not).
   */
  semantic: {
    /** Dark theme — the default, applied with no `data-theme` attribute. */
    dark: {
      /** `--bg`: page background. */
      bg: gray[900],
      /** `--surface`: raised panels sitting on the background. */
      surface: gray[800],
      /** `--border`: hairlines inside content. */
      border: gray[600],
      /** `--chrome-border`: stronger dividers framing app chrome. */
      chromeBorder: gray[500],
      /** `--text`: primary body copy. */
      text: gray[50],
      /** `--text-muted`: secondary copy. `gray-200` (not `gray-300`) so it clears WCAG AA (4.5:1). */
      textMuted: gray[200],
      /** `--accent`: brand teal for links and emphasis. */
      accent: teal[500],
      /** `--accent-contrast`: foreground legible on top of `accent`. */
      accentContrast: gray[900],
      /** `--info`: informational status. */
      info: teal[400],
      /** `--success`: positive status. */
      success: "#4ade80",
      /** `--warning`: cautionary status. */
      warning: "#fbbf24",
      /** `--danger`: destructive or error status. */
      danger: "#f87171",
    },
    /** Light theme — opt in with `data-theme="light"`. */
    light: {
      /** `--bg`: page background. Pure white, brighter than any ramp shade. */
      bg: "#ffffff",
      /** `--surface`: raised panels sitting on the background. */
      surface: gray[50],
      /** `--border`: hairlines inside content. */
      border: gray[100],
      /**
       * `--chrome-border`: stronger dividers framing app chrome. A blend that
       * lands between `gray-100` and `gray-300`; kept as the CSS expression
       * because `color-mix()` has no static hex equivalent.
       */
      chromeBorder: "color-mix(in srgb, var(--gray-100) 70%, var(--gray-300))",
      /** `--text`: primary body copy. */
      text: gray[900],
      /** `--text-muted`: secondary copy. */
      textMuted: gray[300],
      /** `--accent`: brand teal, darkened for contrast on white. */
      accent: teal[700],
      /** `--accent-contrast`: foreground legible on top of `accent`. */
      accentContrast: "#ffffff",
      /** `--info`: informational status. */
      info: teal[700],
      /** `--success`: positive status. */
      success: "#16a34a",
      /** `--warning`: cautionary status. */
      warning: "#d97706",
      /** `--danger`: destructive or error status. */
      danger: "#dc2626",
    },
  },
  /**
   * The brand type scale: eight Public Sans styles and seven Martian Mono
   * styles. `size` and `letterSpacing` are px, `lineHeight` is unitless.
   * `name` is the canonical display label used by the type specimen.
   */
  type: {
    /** Public Sans 56/0.9 Bold — the hero headline. */
    headline1: { name: "Headline 1", font: "Public Sans", weight: 700, weightLabel: "Bold", lineHeight: 0.9, letterSpacing: -2, size: 56 },
    /** Public Sans 48/1.0 Semi Bold. */
    headline2: { name: "Headline 2", font: "Public Sans", weight: 600, weightLabel: "Semi Bold", lineHeight: 1.0, letterSpacing: -2, size: 48 },
    /** Public Sans 36/1.0 Semi Bold. */
    headline3: { name: "Headline 3", font: "Public Sans", weight: 600, weightLabel: "Semi Bold", lineHeight: 1.0, letterSpacing: -2, size: 36 },
    /** Public Sans 24/1.0 Semi Bold. */
    headline4: { name: "Headline 4", font: "Public Sans", weight: 600, weightLabel: "Semi Bold", lineHeight: 1.0, letterSpacing: -2, size: 24 },
    /** Public Sans 20/1.2 Semi Bold. */
    headline5: { name: "Headline 5", font: "Public Sans", weight: 600, weightLabel: "Semi Bold", lineHeight: 1.2, letterSpacing: -2, size: 20 },
    /** Public Sans 17/1.5 Regular — lead paragraphs. */
    bodyL: { name: "Body L", font: "Public Sans", weight: 400, weightLabel: "Regular", lineHeight: 1.5, letterSpacing: 0, size: 17 },
    /** Public Sans 15/1.5 Regular — default body copy. */
    bodyM: { name: "Body M", font: "Public Sans", weight: 400, weightLabel: "Regular", lineHeight: 1.5, letterSpacing: 0, size: 15 },
    /** Public Sans 13/1.5 Regular — dense UI copy. */
    bodyS: { name: "Body S", font: "Public Sans", weight: 400, weightLabel: "Regular", lineHeight: 1.5, letterSpacing: 0, size: 13 },
    /** Martian Mono 54/1.0 Semi Bold — alternate hero headline. */
    h1Alt: { name: "H1 Alt", font: "Martian Mono", weight: 600, weightLabel: "Semi Bold", lineHeight: 1.0, letterSpacing: -3, size: 54 },
    /** Martian Mono 46/1.1 Medium. */
    h2Alt: { name: "H2 Alt", font: "Martian Mono", weight: 500, weightLabel: "Medium", lineHeight: 1.1, letterSpacing: -3, size: 46 },
    /** Martian Mono 34/1.1 Medium. */
    h3Alt: { name: "H3 Alt", font: "Martian Mono", weight: 500, weightLabel: "Medium", lineHeight: 1.1, letterSpacing: -3, size: 34 },
    /** Martian Mono 22/1.1 Medium. */
    h4Alt: { name: "H4 Alt", font: "Martian Mono", weight: 500, weightLabel: "Medium", lineHeight: 1.1, letterSpacing: -3, size: 22 },
    /** Martian Mono 18/1.3 Medium. */
    h5Alt: { name: "H5 Alt", font: "Martian Mono", weight: 500, weightLabel: "Medium", lineHeight: 1.3, letterSpacing: -3, size: 18 },
    /** Martian Mono 12/1.4 Light — code blocks and inline code. */
    code: { name: "Code", font: "Martian Mono", weight: 300, weightLabel: "Light", lineHeight: 1.4, letterSpacing: 0, size: 12 },
    /** Martian Mono 14/1.4 Light — eyebrows, captions, metadata. */
    accentCaption: { name: "Accent / Caption", font: "Martian Mono", weight: 300, weightLabel: "Light", lineHeight: 1.4, letterSpacing: 0, size: 14 },
  },
  /**
   * The dot-grid texture: circles strung along horizontal and vertical lines
   * that form large empty square cells.
   */
  grid: {
    /**
     * `--grid-cell`, in px: the line-to-line spacing. Kept an odd multiple
     * (27×) of the `lg` gap so dots land on the intersections.
     */
    cell: 216,
    /**
     * `--dot-color` per theme. Kept a touch off the page background so the
     * texture reads softly rather than as a pattern of visible dots.
     */
    color: {
      /** Dark theme: one step up from the `gray-900` background. */
      dark: gray[700],
      /** Light theme: one step down from the white background. */
      light: gray[50],
    },
    /**
     * The three approved densities, differing only in dot size and spacing.
     * `radius` and `gap` (center-to-center spacing along a line) are px.
     * `lg` is what the `:root` `--dot-radius`/`--dot-gap` defaults resolve to.
     */
    density: {
      /** Spacious full-bleed backdrops: hero areas and large empty regions. */
      lg: { name: "Large", radius: 2, gap: 8 },
      /** The site-wide baseline: section backgrounds and medium surfaces. */
      md: { name: "Medium", radius: 1.5, gap: 6 },
      /** Compact contexts: small cards, tight panels, constrained components. */
      sm: { name: "Small", radius: 1, gap: 5 },
    },
  },
} as const;

/** The shape of the exported {@link tokens} object. */
export type Tokens = typeof tokens;
