import { describe, expect, test } from "bun:test";

import { isRunSampled } from "@hone/loop/judge/sample";

const RUN_COUNT = 20_000;
const QUARTER = 0.25;
const TOLERANCE = 0.02;

function buildRunIds(): string[] {
  return Array.from(
    { length: RUN_COUNT },
    (_, index) => `${index.toString(16).padStart(32, "0")}-${"a".repeat(16)}`,
  );
}

function countSampled(scorerName: string, sampleRate: number): number {
  return buildRunIds().filter((runId) => isRunSampled({ runId, scorerName, sampleRate })).length;
}

describe("isRunSampled", () => {
  test("never samples at rate 0", () => {
    expect(countSampled("task", 0)).toBe(0);
  });

  test("always samples at rate 1", () => {
    expect(countSampled("task", 1)).toBe(RUN_COUNT);
  });

  test("samples about a quarter of the runs at rate 0.25", () => {
    const share = countSampled("task", QUARTER) / RUN_COUNT;

    expect(Math.abs(share - QUARTER)).toBeLessThan(TOLERANCE);
  });

  test("gives the same answer every time for the same run and scorer", () => {
    const request = { runId: buildRunIds()[7] ?? "", scorerName: "task", sampleRate: QUARTER };

    expect(isRunSampled(request)).toBe(isRunSampled(request));
  });

  test("keeps every run sampled at a lower rate sampled at a higher rate", () => {
    const lowerCount = countSampled("tools", 0.1);
    const higherCount = countSampled("tools", 0.5);

    expect(higherCount).toBeGreaterThan(lowerCount);
    const isNested = buildRunIds().every(
      (runId) =>
        !isRunSampled({ runId, scorerName: "tools", sampleRate: 0.1 }) ||
        isRunSampled({ runId, scorerName: "tools", sampleRate: 0.5 }),
    );

    expect(isNested).toBe(true);
  });

  test("picks different runs for different scorers", () => {
    const taskRuns = buildRunIds().filter((runId) =>
      isRunSampled({ runId, scorerName: "task", sampleRate: QUARTER }),
    );
    const sharedCount = taskRuns.filter((runId) =>
      isRunSampled({ runId, scorerName: "tone", sampleRate: QUARTER }),
    ).length;

    expect(sharedCount / taskRuns.length).toBeLessThan(QUARTER + TOLERANCE * 2);
  });
});
