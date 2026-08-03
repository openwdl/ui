import * as api from "./index";

describe("@openwdl/ui public API", () => {
  it("exports the theme provider, hook, and tokens", () => {
    expect(typeof api.ThemeProvider).toBe("function");
    expect(typeof api.useTheme).toBe("function");
    expect(api.tokens.color.teal[500]).toBe("#4bd8fa");
    expect(api.STORAGE_KEY).toBe("openwdl-theme");
  });

  it("no longer exports the Task 1 placeholder", () => {
    expect("packageName" in api).toBe(false);
  });

  it("exports only the canonical NavBar and Footer chrome components", () => {
    expect(api.NavBar).toBeDefined();
    expect(typeof api.Footer).toBe("function");
    expect("Nav" in api).toBe(false);
    expect("OpenWDLNav" in api).toBe(false);
    expect("OpenWDLFooter" in api).toBe(false);
  });
});
