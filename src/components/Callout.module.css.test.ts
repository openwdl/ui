import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "Callout.module.css"), "utf8");

describe("Callout.module.css", () => {
  it("uses the blog note's icon-gutter treatment", () => {
    expect(css).toMatch(
      /\.callout\s*\{(?=[^}]*display:\s*grid)(?=[^}]*grid-template-columns:\s*2\.75rem minmax\(0,\s*1fr\))(?=[^}]*border-radius:\s*8px)(?=[^}]*overflow:\s*hidden)[^}]*\}/s,
    );
    expect(css).toMatch(
      /\.icon\s*\{(?=[^}]*align-self:\s*stretch)(?=[^}]*background:\s*var\(--callout-color\))(?=[^}]*color:\s*var\(--accent-contrast\))[^}]*\}/s,
    );
    expect(css).toMatch(
      /\.content\s*\{[^}]*padding:\s*1rem 1\.25rem[^}]*\}/s,
    );
  });

  it("preserves each variant's semantic gutter and background colors", () => {
    expect(css).toMatch(/\.note\s*\{[^}]*--callout-color:\s*var\(--info\)[^}]*background:\s*color-mix\(in srgb,\s*var\(--info\) 7%,\s*var\(--surface\)\)/s);
    expect(css).toMatch(/\.danger\s*\{[^}]*--callout-color:\s*var\(--danger\)[^}]*background:\s*color-mix\(in srgb,\s*var\(--danger\) 7%,\s*var\(--surface\)\)/s);
  });
});
