import { describe, expect, it } from "vitest";
import { safeReturnUrl } from "@/lib/returnTo";

const origin = "https://thestembee.com";

describe("safeReturnUrl", () => {
  it("allows the learn site and other STEMbee pages", () => {
    expect(safeReturnUrl("https://learn.thestembee.com/courses/scratch", origin)).toBe("https://learn.thestembee.com/courses/scratch");
    expect(safeReturnUrl("/dashboard", origin)).toBe("https://thestembee.com/dashboard");
    expect(safeReturnUrl("https://www.thestembee.com/", origin)).toBe("https://www.thestembee.com/");
  });

  it("refuses other websites and tricks", () => {
    expect(safeReturnUrl("https://evil.example", origin)).toBeNull();
    expect(safeReturnUrl("https://thestembee.com.evil.example/", origin)).toBeNull();
    expect(safeReturnUrl("//evil.example/path", origin)).toBeNull();
    expect(safeReturnUrl("javascript:alert(1)", origin)).toBeNull();
    expect(safeReturnUrl("http://learn.thestembee.com/", origin)).toBeNull();
  });

  it("returns nothing when there is no return address", () => {
    expect(safeReturnUrl(null, origin)).toBeNull();
    expect(safeReturnUrl("", origin)).toBeNull();
  });
});
