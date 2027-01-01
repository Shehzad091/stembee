import { beforeEach, describe, expect, it } from "vitest";
import { createCookieStorage, sharedCookieDomain } from "@/integrations/supabase/authStorage";

const clearCookies = () => {
  for (const part of document.cookie.split("; ")) {
    const name = part.split("=")[0];
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
};

beforeEach(() => {
  clearCookies();
  window.localStorage.clear();
});

describe("sharedCookieDomain", () => {
  it("shares the session across thestembee.com and its subdomains only", () => {
    expect(sharedCookieDomain("thestembee.com")).toBe(".thestembee.com");
    expect(sharedCookieDomain("learn.thestembee.com")).toBe(".thestembee.com");
    expect(sharedCookieDomain("www.thestembee.com")).toBe(".thestembee.com");
    expect(sharedCookieDomain("localhost")).toBeNull();
    expect(sharedCookieDomain("thestembee.com.evil.example")).toBeNull();
    expect(sharedCookieDomain("notthestembee.com")).toBeNull();
  });
});

describe("cookie storage", () => {
  // jsdom runs on localhost, so no Domain attribute here; the splitting logic is the same.
  const storage = () => createCookieStorage(null, false);

  it("stores and reads back a value", () => {
    storage().setItem("sb-auth", '{"access_token":"abc"}');
    expect(storage().getItem("sb-auth")).toBe('{"access_token":"abc"}');
  });

  it("splits a large session across several cookies and joins it back", () => {
    const big = JSON.stringify({ token: "x".repeat(7000), user: { name: "Zara Khan ✓" } });
    storage().setItem("sb-auth", big);
    expect(document.cookie.split("; ").filter((c) => c.startsWith("sb-auth.")).length).toBeGreaterThan(2);
    expect(storage().getItem("sb-auth")).toBe(big);
  });

  it("removes leftover pieces when a smaller session replaces a larger one", () => {
    storage().setItem("sb-auth", "y".repeat(9000));
    storage().setItem("sb-auth", "small");
    expect(storage().getItem("sb-auth")).toBe("small");
    expect(document.cookie).not.toContain("sb-auth.1=");
  });

  it("signs out by removing every piece", () => {
    storage().setItem("sb-auth", "z".repeat(9000));
    storage().removeItem("sb-auth");
    expect(storage().getItem("sb-auth")).toBeNull();
  });

  it("moves a session saved in localStorage by the old version, so nobody is signed out", () => {
    window.localStorage.setItem("sb-auth", '{"access_token":"old"}');
    expect(storage().getItem("sb-auth")).toBe('{"access_token":"old"}');
    expect(window.localStorage.getItem("sb-auth")).toBeNull();
    expect(storage().getItem("sb-auth")).toBe('{"access_token":"old"}');
  });

  it("returns nothing when there is no session", () => {
    expect(storage().getItem("sb-auth")).toBeNull();
  });
});
