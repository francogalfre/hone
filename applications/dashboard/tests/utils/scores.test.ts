import { describe, expect, test } from "bun:test";

import type { ScoreRow } from "@hone/database/scores/schema";

import { buildJudgment } from "@/../tests/support/nightly";
import { buildScoreEntries, buildScoreInsert } from "@/utils/scores";

function buildRow(scorerName: string, scorerVersion: string): ScoreRow {
  return {
    runId: "run",
    scorerName,
    scorerVersion,
    label: "good",
    score: 1,
    isPassing: true,
    reason: "reason",
    inputTokens: null,
    outputTokens: null,
    modelId: "model",
    judgedAt: new Date(0),
  };
}

describe("buildScoreEntries", () => {
  test("lists every known scorer, judged or not, and scorers that only have a score", () => {
    const entries = buildScoreEntries(
      ["task", "tone"],
      [buildRow("task", "v2"), buildRow("old", "v1")],
    );

    expect(entries.map((entry) => entry.scorerName)).toEqual(["old", "task", "tone"]);
    expect(entries.map((entry) => entry.score?.scorerVersion)).toEqual(["v1", "v2", undefined]);
  });

  test("takes the first row of a scorer, the newest one", () => {
    const entries = buildScoreEntries(["task"], [buildRow("task", "new"), buildRow("task", "old")]);

    expect(entries[0]?.score?.scorerVersion).toBe("new");
  });
});

describe("buildScoreInsert", () => {
  test("keeps null token counts null and adds the run and scorer version", () => {
    const insert = buildScoreInsert({
      runId: "run",
      scorerVersion: "v1",
      judgment: buildJudgment("task"),
    });

    expect(insert.outputTokens).toBeNull();
    expect(insert).toMatchObject({ runId: "run", scorerName: "task", scorerVersion: "v1" });
  });
});
