import { describe, expect, it } from "vitest";
import { testTranslator as t } from "@/test/translator";
import { formatRetryAfter } from "./utils";

describe("formatRetryAfter", () => {
  describe("up to one minute: seconds", () => {
    it.each([
      [1, "1 second"],
      [2, "2 seconds"],
      [42, "42 seconds"],
      [59, "59 seconds"],
      [60, "60 seconds"],
    ])("%i → %s", (seconds, expected) => {
      expect(formatRetryAfter(seconds, t)).toBe(expected);
    });

    it("rounds fractional seconds up", () => {
      expect(formatRetryAfter(0.2, t)).toBe("1 second");
      expect(formatRetryAfter(41.1, t)).toBe("42 seconds");
    });
  });

  describe("past one minute: whole minutes, rounded up", () => {
    it.each([
      [61, "2 minutes"],
      [60.5, "2 minutes"],
      [119, "2 minutes"],
      [120, "2 minutes"],
      [121, "3 minutes"],
      [300, "5 minutes"],
      [59 * 60, "59 minutes"],
    ])("%d → %s", (seconds, expected) => {
      expect(formatRetryAfter(seconds, t)).toBe(expected);
    });
  });

  describe("an hour or more: hours and minutes", () => {
    it.each([
      [3599, "1 hour"],
      [3600, "1 hour"],
      [3601, "1 hour 1 minute"],
      [3600 + 60, "1 hour 1 minute"],
      [3600 + 2 * 60, "1 hour 2 minutes"],
      [2 * 3600 + 60, "2 hours 1 minute"],
      [3 * 3600 + 11 * 60 + 30, "3 hours 12 minutes"],
      [24 * 3600, "24 hours"],
    ])("%i → %s", (seconds, expected) => {
      expect(formatRetryAfter(seconds, t)).toBe(expected);
    });
  });

  it("clamps zero and negative values to 0 seconds", () => {
    expect(formatRetryAfter(0, t)).toBe("0 seconds");
    expect(formatRetryAfter(-5, t)).toBe("0 seconds");
  });
});
