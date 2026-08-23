import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "Callout.module.css"), "utf8");

describe("Callout.module.css", () => {
  it("derives an accessible label ink instead of using the raw hue everywhere", () => {
    // Measured on the tinted surface: the raw hue clears AA in dark mode
    // (6.1:1 at worst) but lands at 2.38-3.42:1 in light mode, failing 4.5:1 on
    // all four variants. Pulling it 55% toward --text lifts the worst case to
    // 5.67:1 while keeping the color recognisably chromatic.
    expect(css).toMatch(/\.callout\s*\{[^}]*--callout-ink:\s*var\(--callout-color\)/s);
    expect(css).toMatch(
      /\[data-theme="light"\]\s*\.callout\s*\{[^}]*--callout-ink:\s*color-mix\(in srgb,\s*var\(--callout-color\) 55%,\s*var\(--text\)\)/s,
    );
    expect(css).toMatch(/\.icon\s*\{[^}]*color:\s*var\(--callout-ink\)/s);
    expect(css).toMatch(/\.title\s*\{[^}]*color:\s*var\(--callout-ink\)/s);
  });

  it("edges the box with a hairline rather than a full-height colour rail", () => {
    expect(css).toMatch(
      /\.callout\s*\{(?=[^}]*background:\s*color-mix\(in srgb,\s*var\(--callout-color\) 10%,\s*var\(--surface\)\))(?=[^}]*border:\s*1px solid color-mix\(in srgb,\s*var\(--callout-color\) 45%,\s*transparent\))(?=[^}]*border-radius:\s*var\(--radius\))[^}]*\}/s,
    );
    // The 2.75rem saturated icon column is gone: no grid track, and the icon
    // no longer paints its own background.
    expect(css).not.toMatch(/grid-template-columns/);
    expect(css).not.toMatch(/\.icon\s*\{[^}]*background:/s);
    expect(css).not.toMatch(/border-radius:\s*8px/);
  });

  it("puts the icon beside the label with the body on its own full-width row", () => {
    expect(css).toMatch(/\.header\s*\{(?=[^}]*display:\s*flex)(?=[^}]*align-items:\s*center)[^}]*\}/s);
    expect(css).toMatch(/\.body\s*\{[^}]*color:\s*var\(--text\)/s);
  });

  it("maps every variant to its semantic status colour", () => {
    expect(css).toMatch(/\.note\s*\{\s*--callout-color:\s*var\(--info\)/);
    expect(css).toMatch(/\.tip\s*\{\s*--callout-color:\s*var\(--success\)/);
    expect(css).toMatch(/\.warning\s*\{\s*--callout-color:\s*var\(--warning\)/);
    expect(css).toMatch(/\.danger\s*\{\s*--callout-color:\s*var\(--danger\)/);
  });
});
