import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

import type { scores } from "@hone/database/scores/table";

export type ScoreRow = InferSelectModel<typeof scores>;

export type ScoreInsert = Omit<InferInsertModel<typeof scores>, "judgedAt">;

export type ScoreKey = { runId: string; scorerName: string; scorerVersion: string };

export type FindRunsToJudgeRequest = {
  scorerName: string;
  scorerVersion: string;
  startedSince: Date;
  limit: number;
};
