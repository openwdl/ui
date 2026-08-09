import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "OpenWdlLogo.module.css"), "utf8");

describe("OpenWdlLogo.module.css", () => {
  it("shows the dark-theme artwork and hides the light-theme one by default", () => {
    expect(css).toMatch(/\.onLight\s*\{\s*display:\s*none/);
    expect(css).not.toMatch(/^\.onDark\s*\{[^}]*display:\s*none/m);
  });

  it("swaps the pair under the light theme", () => {
    expect(css).toMatch(/\[data-theme="light"\]\s+\.onDark\s*\{\s*display:\s*none/);
    expect(css).toMatch(/\[data-theme="light"\]\s+\.onLight\s*\{\s*display:\s*inline-block/);
  });

  it("switches on the theme attribute alone, never a :global escape hatch", () => {
    expect(css).not.toMatch(/:global\(/);
  });
});
