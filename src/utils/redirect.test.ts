import { describe, expect, it } from "vitest";
import { getSafeRedirect } from "./redirect";

const { origin } = window.location;

describe("getSafeRedirect", () => {
  it.each([
    ["/", "/"],
    ["/rooms", "/rooms"],
    ["/invoices?status=overdue#list", "/invoices?status=overdue#list"],
    ["/rooms?next=https://evil.com", "/rooms?next=https://evil.com"],
  ])("keeps the in-app path %j", (redirect, path) => {
    expect(getSafeRedirect(redirect)).toBe(`${origin}${path}`);
  });

  it.each([null, "", "rooms", "https://evil.com", "javascript:alert(1)"])(
    "falls back to / for %j, which is not a path",
    (redirect) => {
      expect(getSafeRedirect(redirect)).toBe("/");
    },
  );

  it.each([
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "/\r/evil.com",
  ])("falls back to / for %j, which leads to another origin", (redirect) => {
    expect(getSafeRedirect(redirect)).toBe("/");
  });

  it("falls back to / when the URL can't be parsed", () => {
    expect(getSafeRedirect("//")).toBe("/");
  });

  it("returns an absolute URL so a path starting with // stays in the app", () => {
    const result = getSafeRedirect("/.//evil.com");

    expect(result).toBe(`${origin}//evil.com`);
    // The caller passes the result to location.replace, which parses it again
    expect(new URL(result, origin).origin).toBe(origin);
  });
});
