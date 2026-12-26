import { openDatabase } from "@hone/database/client/open";
import type { HoneDatabase } from "@hone/database/client/schema";
import { findRun } from "@hone/database/runs/find";
import { insertRun } from "@hone/database/runs/insert";
import { listRuns } from "@hone/database/runs/list";
import { hasScore } from "@hone/database/scores/has";
import { insertScore } from "@hone/database/scores/insert";
import { listScoresOfRun } from "@hone/database/scores/list";
import { findRunsToJudge } from "@hone/database/scores/pending";
import type {
  FindRunsToJudgeRequest,
  ScoreInsert,
  ScoreKey,
  ScoreRow,
} from "@hone/database/scores/schema";
import type { InsertRunRequest, ListRunsRequest, RunRow } from "@hone/database/runs/schema";

import { readEnvironment } from "@/lib/environment";

const UNKNOWN_ERROR_NAME = "UnknownError";

let sharedDatabase: HoneDatabase | undefined;

function getDatabase(): HoneDatabase {
  sharedDatabase ??= openDatabase(readEnvironment(process.env).databaseUrl);

  return sharedDatabase;
}

export function listRunRows(request: ListRunsRequest): Promise<RunRow[]> {
  return listRuns(getDatabase(), request);
}

export function findRunRow(runId: string): Promise<RunRow | undefined> {
  return findRun(getDatabase(), runId);
}

export function saveRunRow(request: InsertRunRequest): Promise<void> {
  return insertRun(getDatabase(), request);
}

export function findRunIdsToJudge(request: FindRunsToJudgeRequest): Promise<string[]> {
  return findRunsToJudge(getDatabase(), request);
}

export function hasScoreRow(key: ScoreKey): Promise<boolean> {
  return hasScore(getDatabase(), key);
}

export async function saveScoreRow(score: ScoreInsert): Promise<boolean> {
  try {
    return await insertScore(getDatabase(), score);
  } catch (error) {
    throw describeSaveFailure(score, error instanceof Error ? error : null);
  }
}

function describeSaveFailure(score: ScoreInsert, failure: Error | null): Error {
  const errorName = failure === null ? UNKNOWN_ERROR_NAME : failure.name;

  return new Error(
    `could not save the score of scorer "${score.scorerName}" for run ${score.runId}: ${errorName}`,
  );
}

export function listScoreRows(runId: string): Promise<ScoreRow[]> {
  return listScoresOfRun(getDatabase(), runId);
}
