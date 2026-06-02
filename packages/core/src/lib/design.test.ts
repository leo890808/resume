import { describe, it, expect } from "vitest";
import { defaultDesign, designToCssVars, cssVarsToString } from "./design";

describe("design helpers", () => {
  it("defaultDesign has all required fields", () => {
    expect(defaultDesign.palette.bg).toBe("#ffffff");
    expect(defaultDesign.palette.text).toBe("#171717");
    expect(defaultDesign.fonts.display).toContain("Georgia");
    expect(defaultDesign.typeScale.hero).toBe(32);
    expect(defaultDesign.radius).toBe(4);
  });

  it("designToCssVars returns correct prefix", () => {
    const vars = designToCssVars(defaultDesign);
    expect(vars["--or-bg"]).toBe("#ffffff");
    expect(vars["--or-font-display"]).toContain("Georgia");
    expect(vars["--or-radius"]).toBe("4px");
  });

  it("cssVarsToString produces valid CSS", () => {
    const vars = { "--or-bg": "#000", "--or-text": "#fff" };
    const result = cssVarsToString(vars);
    expect(result).toContain("--or-bg: #000;");
    expect(result).toContain("--or-text: #fff;");
  });
});
