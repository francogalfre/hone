import { describe, expect, test } from "bun:test";

import {
  formatDuration,
  formatOutcome,
  formatStartTime,
  formatTokens,
  prettifyJson,
} from "@/utils/format";

describe("formatDuration", () => {
  test.each([
    [-5, "0 ms"],
    [0, "0 ms"],
    [420, "420 ms"],
    [999, "999 ms"],
    [1000, "1.0 s"],
    [2800, "2.8 s"],
    [59_949, "59.9 s"],
    [59_960, "1 min 0 s"],
    [72_000, "1 min 12 s"],
    [3_599_400, "59 min 59 s"],
    [3_599_600, "1 h 0 min"],
    [5_400_000, "1 h 30 min"],
  ])("formats %p milliseconds as %p", (milliseconds, expected) => {
    expect(formatDuration(milliseconds)).toBe(expected);
  });
});

describe("formatTokens", () => {
  test.each([
    [0, "0"],
    [87, "87"],
    [1204, "1,204"],
    [1_234_567, "1,234,567"],
  ])("formats %p as %p", (count, expected) => {
    expect(formatTokens(count)).toBe(expected);
  });
});

describe("formatStartTime", () => {
  test("writes the time in UTC to the minute", () => {
    expect(formatStartTime(new Date(Date.UTC(2026, 11, 24, 9, 5, 59)))).toBe(
      "2026-12-24 09:05 UTC",
    );
  });
});

describe("formatOutcome", () => {
  test("writes the outcome as a word", () => {
    expect(formatOutcome("completed")).toBe("Completed");
    expect(formatOutcome("failed")).toBe("Failed");
  });
});

describe("prettifyJson", () => {
  test("indents valid json", () => {
    expect(prettifyJson('{"a":1,"b":[2]}')).toBe('{\n  "a": 1,\n  "b": [\n    2\n  ]\n}');
  });

  test("returns text that is not json as it is", () => {
    expect(prettifyJson("not { json")).toBe("not { json");
  });
});
