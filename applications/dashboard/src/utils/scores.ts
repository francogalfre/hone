import type { Judgment } from "@hone/loop/judge/schema";
import type { ScoreInsert, ScoreRow } from "@hone/database/scores/schema";

import type { ScoreEntry } from "@/schemas/scores";

type BuildScoreInsertRequest = { runId: string; scorerVersion: string; judgment: Judgment };

export function buildScoreInsert(request: BuildScoreInsertRequest): ScoreInsert {
  const { judgment } = request;

  return {
    runId: request.runId,
    scorerName: judgment.scorerName,
    scorerVersion: request.scorerVersion,
    label: judgment.label,
    score: judgment.score,
    isPassing: judgment.isPassing,
    reason: judgment.reason,
    inputTokens: judgment.usage.inputTokens,
    outputTokens: judgment.usage.outputTokens,
    modelId: judgment.modelId,
  };
}

export function buildScoreEntries(scorerNames: string[], rows: ScoreRow[]): ScoreEntry[] {
  const names = [...new Set([...scorerNames, ...rows.map((row) => row.scorerName)])].toSorted();

  return names.map((scorerName) => {
    const newestRow = rows.find((row) => row.scorerName === scorerName);

    return { scorerName, score: newestRow };
  });
}
