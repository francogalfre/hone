import { describe, expect, test } from "bun:test";

import {
  LOOK_BACK_IN_MILLISECONDS,
  MAXIMUM_JUDGMENTS_PER_NIGHT,
  computeWindowStart,
  interleaveCandidates,
  limitCandidates,
  summarizeOutcomes,
} from "@/lib/nightly";
import type { NightlyCandidate } from "@/schemas/nightly";

function candidate(scorerName: string, runId: string): NightlyCandidate {
  return { runId, scorerName };
}

describe("computeWindowStart", () => {
  test("goes back by the look back from the scheduled time", () => {
    const start = computeWindowStart("2026-12-25T03:00:00.000Z");

    expect(start.getTime()).toBe(
      Date.parse("2026-12-25T03:00:00.000Z") - LOOK_BACK_IN_MILLISECONDS,
    );
  });
});

describe("interleaveCandidates", () => {
  test("takes one candidate of each scorer in turn", () => {
    const task = [candidate("task", "1"), candidate("task", "2"), candidate("task", "3")];
    const tone = [candidate("tone", "1")];

    const names = interleaveCandidates([task, tone]).map(
      (entry) => `${entry.scorerName}${entry.runId}`,
    );

    expect(names).toEqual(["task1", "tone1", "task2", "task3"]);
  });

  test("returns nothing for no lists", () => {
    expect(interleaveCandidates([])).toEqual([]);
  });
});

describe("limitCandidates", () => {
  test("keeps the first candidates up to the cap and counts all", () => {
    const all = Array.from({ length: MAXIMUM_JUDGMENTS_PER_NIGHT + 5 }, (_, index) =>
      candidate("task", String(index)),
    );

    const listing = limitCandidates(all);

    expect(listing.candidates).toHaveLength(MAXIMUM_JUDGMENTS_PER_NIGHT);
    expect(listing.eligibleCount).toBe(MAXIMUM_JUDGMENTS_PER_NIGHT + 5);
  });
});

describe("summarizeOutcomes", () => {
  test("counts each outcome and groups the skipped ones", () => {
    const listing = { candidates: [candidate("task", "1")], eligibleCount: 7 };

    const summary = summarizeOutcomes({
      listing,
      outcomes: ["judged", "judged", "already-judged", "trace-missing", "scorer-missing", "failed"],
    });

    expect(summary).toEqual({
      eligibleCount: 7,
      candidateCount: 1,
      judgedCount: 2,
      alreadyJudgedCount: 1,
      skippedCount: 2,
      failedCount: 1,
    });
  });
});
