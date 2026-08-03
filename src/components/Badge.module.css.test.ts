import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "Badge.module.css"), "utf8");

describe("Badge.module.css", () => {
  it("adds a semantic-color signal dot to every badge", () => {
    expect(css).toMatch(/\.badge::before\s*\{[^}]*width:\s*0\.375rem/s);
    expect(css).toMatch(/\.badge::before\s*\{[^}]*border-radius:\s*50%/s);
    expect(css).toMatch(/\.badge::before\s*\{[^}]*background:\s*currentColor/s);
  });
});
