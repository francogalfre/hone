import { describe, expect, test } from "bun:test";

import { findTextCap, truncateText } from "@hone/loop/judge/prompt/truncate";

describe("truncateText", () => {
  test("keeps a text that fits", () => {
    expect(truncateText("short", 10)).toBe("short");
  });

  test("keeps the start and the end and says how much was cut", () => {
    expect(truncateText("abcdefghij", 4)).toBe("ab[truncated, 6 characters cut]ij");
  });

  test("keeps only the marker when nothing may stay", () => {
    expect(truncateText("abc", 0)).toBe("[truncated, 3 characters cut]");
  });

  test("never splits a surrogate pair", () => {
    const text = "😀".repeat(20);

    for (let cap = 0; cap < text.length; cap += 1) {
      expect(truncateText(text, cap).isWellFormed()).toBe(true);
    }
  });
});

describe("findTextCap", () => {
  test("does not cut anything when everything fits", () => {
    expect(findTextCap([10, 20], 100)).toBe(Number.POSITIVE_INFINITY);
  });

  test("lets short texts keep their length and shares the rest", () => {
    expect(findTextCap([10, 500, 500], 110)).toBe(50);
  });
});
