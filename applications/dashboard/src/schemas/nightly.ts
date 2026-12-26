import { z } from "zod";

import type { FindRunsToJudgeRequest, ScoreInsert, ScoreKey } from "@hone/database/scores/schema";
import type { Judgment, Scorer } from "@hone/loop/judge/schema";
import type { RecordedRun } from "@hone/sdk/trace/schema";

const EXECUTION_ID_PATTERN = /^[A-Za-z0-9._:-]{1,200}$/;

export const scheduleHeadersSchema = z.object({
  executionId: z.string().regex(EXECUTION_ID_PATTERN),
  scheduledAt: z.iso.datetime({ offset: true }),
});

export type NightlyCandidate = { runId: string; scorerName: string };

export type CandidateListing = { candidates: NightlyCandidate[]; eligibleCount: number };

export type JudgmentOutcome =
  | "judged"
  | "already-judged"
  | "trace-missing"
  | "scorer-missing"
  | "failed";

export type NightlySummary = {
  eligibleCount: number;
  candidateCount: number;
  judgedCount: number;
  alreadyJudgedCount: number;
  skippedCount: number;
  failedCount: number;
};

export type SummarizeRequest = { listing: CandidateListing; outcomes: JudgmentOutcome[] };

export type NightlyEvent = {
  name: string;
  fields: Readonly<Record<string, string | number | boolean>>;
};

export type JudgeRequest = { run: RecordedRun; scorer: Scorer };

export type ListingCollaborators = {
  loadScorers: () => Promise<Scorer[]>;
  findRunIdsToJudge: (request: FindRunsToJudgeRequest) => Promise<string[]>;
  logEvent: (event: NightlyEvent) => void;
};

export type JudgingCollaborators = {
  loadScorers: () => Promise<Scorer[]>;
  hasScore: (key: ScoreKey) => Promise<boolean>;
  loadRun: (runId: string) => Promise<RecordedRun | undefined>;
  judge: (request: JudgeRequest) => Promise<Judgment>;
  saveScore: (score: ScoreInsert) => Promise<boolean>;
  logEvent: (event: NightlyEvent) => void;
};

export type ListCandidatesRequest = { scheduledAtIso: string };

export type StartNightlyRequest = { scheduledAtIso: string; executionId: string };

export type StartedNightly = { runId: string | null; isDuplicate: boolean };

export type NightlyWorkflow = (scheduledAtIso: string) => Promise<NightlySummary>;

export type StartWorkflowRequest = StartNightlyRequest & { workflow: NightlyWorkflow };

export type NightlyRouteCollaborators = {
  cronSecret: string | null;
  startNightly: (request: StartNightlyRequest) => Promise<StartedNightly>;
};
