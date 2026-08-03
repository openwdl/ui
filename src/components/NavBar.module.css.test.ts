import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "NavBar.module.css"), "utf8");

describe("NavBar.module.css", () => {
  it("separates the GitHub utility from the primary action", () => {
    expect(css).toMatch(/\.action\s*\{[^}]*margin-left:\s*1\.25rem/s);
  });
});
