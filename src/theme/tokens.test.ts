import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { tokens } from "./tokens";

const css = readFileSync(resolve(__dirname, "theme.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Every rule in theme.css, keyed by its normalized (whitespace-free) selector list.
const rules = new Map(
  [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [m[1].replace(/\s+/g, ""), m[2]] as const),
);

function declarations(selector: string): Record<string, string> {
  const body = rules.get(selector);
  if (body === undefined) throw new Error(`theme.css has no rule for \`${selector}\``);
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
}

const primitives = declarations(":root");
const themes = {
  dark: declarations(':root,[data-theme="dark"]'),
  light: declarations('[data-theme="light"]'),
} as const;

/** Resolves one level of `var(--primitive)` indirection against the `:root` block. */
function resolveVar(value: string): string {
  const ref = /^var\((--[\w-]+)\)$/.exec(value);
  return ref ? (primitives[ref[1]] ?? value) : value;
}

/** True when a declaration is a hex literal or a `var()` pointing at a known primitive. */
function isStaticallyResolvable(value: string): boolean {
  if (/^#[0-9a-f]{3,8}$/i.test(value)) return true;
  const ref = /^var\((--[\w-]+)\)$/.exec(value);
  return ref !== null && ref[1] in primitives;
}

const SEMANTIC_PROPS = {
  bg: "--bg",
  surface: "--surface",
  border: "--border",
  chromeBorder: "--chrome-border",
  text: "--text",
  textMuted: "--text-muted",
  accent: "--accent",
  accentContrast: "--accent-contrast",
  info: "--info",
  success: "--success",
  warning: "--warning",
  danger: "--danger",
} as const;

/*
 * Semantic declarations that have no static value and so are compared verbatim
 * against the CSS expression string held in tokens.ts instead of being resolved
 * to a color. `light --chrome-border` is a `color-mix()`, which only a browser
 * can evaluate. The allowlist is asserted to be exhaustive below, so if any
 * other role grows a function value the suite fails until it is triaged here.
 */
const UNRESOLVABLE = ["light --chrome-border"];

describe("tokens ↔ theme.css", () => {
  it("mirrors every theme-independent custom property on :root", () => {
    const expected: Record<string, string> = {
      ...Object.fromEntries(Object.entries(tokens.color.teal).map(([s, hex]) => [`--teal-${s}`, hex])),
      ...Object.fromEntries(Object.entries(tokens.color.gray).map(([s, hex]) => [`--gray-${s}`, hex])),
      "--font-sans": tokens.font.sans,
      "--font-mono": tokens.font.mono,
      "--radius-control": tokens.radius.control,
      "--radius-sm": tokens.radius.sm,
      "--radius": tokens.radius.md,
      "--radius-lg": tokens.radius.lg,
      "--motion-control-duration": tokens.motion.controlDuration,
      "--motion-control-delay": tokens.motion.controlDelay,
      "--motion-control-ease": tokens.motion.controlEase,
      "--motion-control-press-duration": tokens.motion.controlPressDuration,
      "--motion-control-lift": tokens.motion.controlLift,
      "--motion-control-lift-distance": tokens.motion.controlLiftDistance,
      "--maxw": tokens.layout.maxw,
      "--content-w": tokens.layout.contentW,
      "--sidebar-w": tokens.layout.sidebarW,
      "--toc-w": tokens.layout.tocW,
      "--nav-h": tokens.layout.navH,
      "--space": tokens.layout.space,
      "--z-nav": String(tokens.zIndex.nav),
      "--z-overlay": String(tokens.zIndex.overlay),
      "--z-toast": String(tokens.zIndex.toast),
      "--dot-radius": `${tokens.grid.density.lg.radius}px`,
      "--dot-gap": `${tokens.grid.density.lg.gap}px`,
      "--grid-cell": `${tokens.grid.cell}px`,
    };
    // toEqual over the whole block: a property added to either side and missing
    // from the other shows up as an extra/missing key, not just a value diff.
    expect(primitives).toEqual(expected);
  });

  it.each(["dark", "light"] as const)("mirrors every %s theme custom property", (theme) => {
    const declared = themes[theme];
    const expectedKeys = [...Object.values(SEMANTIC_PROPS), "--dot-color"];
    expect(Object.keys(declared).sort()).toEqual([...expectedKeys].sort());

    for (const [role, prop] of Object.entries(SEMANTIC_PROPS)) {
      const raw = declared[prop];
      const expected = tokens.semantic[theme][role as keyof typeof SEMANTIC_PROPS];
      const actual = UNRESOLVABLE.includes(`${theme} ${prop}`) ? raw : resolveVar(raw);
      expect(`${theme} ${prop} = ${actual}`).toBe(`${theme} ${prop} = ${expected}`);
    }

    expect(resolveVar(declared["--dot-color"])).toBe(tokens.grid.color[theme]);
  });

  it("exempts only the documented declarations from static resolution", () => {
    const unresolvable: string[] = [];
    for (const theme of ["dark", "light"] as const) {
      for (const prop of [...Object.values(SEMANTIC_PROPS), "--dot-color"]) {
        if (!isStaticallyResolvable(themes[theme][prop])) unresolvable.push(`${theme} ${prop}`);
      }
    }
    expect(unresolvable.sort()).toEqual([...UNRESOLVABLE].sort());
  });
});

describe("tokens", () => {
  it("keeps the grid cell an odd multiple of the large dot gap so dots meet at intersections", () => {
    const multiple = tokens.grid.cell / tokens.grid.density.lg.gap;
    expect(Number.isInteger(multiple)).toBe(true);
    expect(multiple % 2).toBe(1);
  });

  it("carries the full 15-token brand type scale with unique display names", () => {
    const scale = Object.values(tokens.type);
    expect(scale).toHaveLength(15);
    expect(scale.filter((t) => t.font === "Public Sans")).toHaveLength(8);
    expect(scale.filter((t) => t.font === "Martian Mono")).toHaveLength(7);
    expect(new Set(scale.map((t) => t.name)).size).toBe(15);
  });

  it("offers three dot-grid densities ordered from coarse to fine", () => {
    const { lg, md, sm } = tokens.grid.density;
    expect([lg.radius, md.radius, sm.radius]).toEqual([2, 1.5, 1]);
    expect([lg.gap, md.gap, sm.gap]).toEqual([8, 6, 5]);
  });
});
