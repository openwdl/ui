import { recommendLogoVariant, relativeLuminance } from "./logoVariant";

describe("relativeLuminance", () => {
  it("returns 0 for pure black and 1 for pure white", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 10);
  });

  it("accepts hex with or without the leading '#'", () => {
    expect(relativeLuminance("0A0C12")).toBe(relativeLuminance("#0A0C12"));
  });

  it("is case-insensitive", () => {
    expect(relativeLuminance("#e8e8e9")).toBe(relativeLuminance("#E8E8E9"));
  });

  it("weights green above red above blue", () => {
    const red = relativeLuminance("#ff0000");
    const green = relativeLuminance("#00ff00");
    const blue = relativeLuminance("#0000ff");

    expect(green).toBeGreaterThan(red);
    expect(red).toBeGreaterThan(blue);
  });

  it("applies the WCAG linear segment below the 0.03928 sRGB threshold", () => {
    // 0x08 / 255 = 0.0314 <= 0.03928, so each channel linearises as c / 12.92.
    expect(relativeLuminance("#080808")).toBeCloseTo(8 / 255 / 12.92, 12);
  });
});

describe("recommendLogoVariant", () => {
  it("recommends the white wordmark on pure black", () => {
    expect(recommendLogoVariant("#000000")).toBe("teal-white");
  });

  it("recommends the black wordmark on pure white", () => {
    expect(recommendLogoVariant("#ffffff")).toBe("teal-black");
  });

  it("recommends the white wordmark on the brand dark background", () => {
    expect(recommendLogoVariant("#0A0C12")).toBe("teal-white");
  });

  it("recommends the black wordmark on the brand light background", () => {
    expect(recommendLogoVariant("#E8E8E9")).toBe("teal-black");
  });

  it("splits at the 0.5 luminance midpoint", () => {
    // #BBBBBB sits just below 0.5; #BCBCBC just above.
    expect(relativeLuminance("#BBBBBB")).toBeLessThan(0.5);
    expect(relativeLuminance("#BCBCBC")).toBeGreaterThan(0.5);
    expect(recommendLogoVariant("#BBBBBB")).toBe("teal-white");
    expect(recommendLogoVariant("#BCBCBC")).toBe("teal-black");
  });
});
