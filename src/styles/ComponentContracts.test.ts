import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function stylesheet(path: string) {
  return readFileSync(resolve(__dirname, path), "utf8");
}

function expectControlRadius(path: string, selector: RegExp) {
  expect(stylesheet(path)).toMatch(
    new RegExp(`${selector.source}\\s*\\{[^}]*border-radius:\\s*var\\(--radius-control\\)`, "s"),
  );
}

describe("UI package stylesheet contracts", () => {
  it("defines shared motion, radius, and chrome tokens", () => {
    const css = stylesheet("../theme/theme.css");
    expect(css).toMatch(/--motion-control-duration:\s*190ms/);
    expect(css).toMatch(/--motion-control-delay:\s*45ms/);
    expect(css).toMatch(/--motion-control-ease:\s*cubic-bezier\(\.22,\s*1,\s*\.36,\s*1\)/);
    expect(css).toMatch(/--motion-control-press-duration:\s*80ms/);
    expect(css).toMatch(/--motion-control-lift:\s*0px/);
    expect(css).toMatch(/--motion-control-lift-distance:\s*-2px/);
    expect(css).toMatch(/--radius-control:\s*4px/);
    expect(css).toMatch(
      /:root,\s*\[data-theme="dark"\][^}]*--chrome-border:\s*var\(--gray-500\)/s,
    );
    expect(css).toMatch(
      /\[data-theme="light"\][^}]*--chrome-border:\s*color-mix\(/s,
    );
  });

  it("applies the motion profile to UI package actions", () => {
    const buttonCss = stylesheet("../components/Button.module.css");
    const downloadCss = stylesheet("../components/DownloadButton.module.css");
    expect(buttonCss).toMatch(/transform:\s*translateY\(var\(--motion-control-lift\)\)/);
    expect(buttonCss).toMatch(
      /\.lift\s*\{[^}]*--motion-control-lift:\s*var\(--motion-control-lift-distance\)/s,
    );
    expect(downloadCss).toMatch(
      /\.lift\s*\{[^}]*--motion-control-lift:\s*var\(--motion-control-lift-distance\)/s,
    );
    expect(downloadCss).not.toMatch(
      /\.button:hover\s+svg\s*\{[^}]*transform:\s*translateY/s,
    );
    expect(buttonCss).toMatch(
      /\.button\s*\{[^}]*transition[^}]*var\(--motion-control-duration\)[^}]*var\(--motion-control-ease\)/s,
    );
    // Anchors cannot take `disabled`, so every interactive rule must also be
    // guarded by `aria-disabled` or a link-button would still lift while off.
    expect(buttonCss).toMatch(
      /\.button:hover:not\(:disabled\):not\(\[aria-disabled="true"\]\)\s*\{[^}]*transition-delay:\s*var\(--motion-control-delay\)[^}]*translateY\(var\(--motion-control-lift\)\)/s,
    );
    expect(buttonCss).toMatch(
      /\.button:hover:not\(:disabled\):not\(\[aria-disabled="true"\]\)\s+\.trailingIcon\s*\{[^}]*translateX\(2px\)/s,
    );
    expect(buttonCss).toMatch(
      /\.button:active:not\(:disabled\):not\(\[aria-disabled="true"\]\)\s*\{[^}]*transition-delay:\s*0ms[^}]*var\(--motion-control-press-duration\)/s,
    );
    for (const variant of ["primary", "secondary", "ghost", "danger"]) {
      expect(buttonCss).toMatch(
        new RegExp(`\\.${variant}:hover:not\\(:disabled\\):not\\(\\[aria-disabled="true"\\]\\)`),
      );
    }
    expect(buttonCss).toMatch(/\.button:disabled,\s*\.button\[aria-disabled="true"\]\s*\{[^}]*cursor:\s*not-allowed/s);

    for (const path of [
      "../components/IconButton.module.css",
      "../components/CopyButton.module.css",
      "../components/DownloadButton.module.css",
      "../components/NavBar.module.css",
      "../components/Footer.module.css",
    ]) {
      expect(stylesheet(path)).toContain("var(--motion-control-duration)");
      expect(stylesheet(path)).toContain("var(--motion-control-ease)");
    }
  });

  it("uses the control radius token for UI actions and preserves content surfaces", () => {
    expectControlRadius("../components/Button.module.css", /\.button/);
    expectControlRadius("../components/IconButton.module.css", /\.iconButton/);
    expectControlRadius("../components/CopyButton.module.css", /\.button/);
    expectControlRadius("../components/DownloadButton.module.css", /\.button/);
    expectControlRadius("../components/CodeBlock.module.css", /\.copy/);
    expectControlRadius("../components/NavBar.module.css", /\.action/);
    expectControlRadius("../components/NavBar.module.css", /\.menuButton/);
    expectControlRadius("../components/Footer.module.css", /\.ctaAction/);
    expect(stylesheet("../components/Card.module.css"))
      .toMatch(/\.card\s*\{[^}]*border-radius:\s*var\(--radius-lg\)/s);
  });

  it("uses the structural border on the navbar", () => {
    expect(stylesheet("../components/NavBar.module.css")).toMatch(
      /\.nav\s*\{[^}]*border-bottom:\s*1px solid var\(--chrome-border\)/s,
    );
  });

  it("keeps reduced-motion and ultrawide overrides in shared stylesheets", () => {
    expect(stylesheet("../theme/base.css")).toMatch(
      /prefers-reduced-motion:\s*reduce/,
    );
    expect(stylesheet("../theme/base.css")).toMatch(
      /transition-duration:\s*0\.01ms\s*!important/,
    );
    expect(stylesheet("../theme/base.css")).toMatch(
      /@media\s*\(min-width:\s*200rem\)\s*\{[^}]*html\s*\{[^}]*font-size:\s*clamp\(100%,\s*0\.5vw,\s*150%\)/s,
    );

    const theme = stylesheet("../theme/theme.css");
    for (const [name, rem] of [
      ["--maxw", 75],
      ["--content-w", 51.25],
      ["--sidebar-w", 16.25],
      ["--toc-w", 12.5],
      ["--nav-h", 3.3125],
    ] as const) {
      expect(theme).toMatch(new RegExp(`${name}:\\s*${rem}rem`));
    }
  });
});
