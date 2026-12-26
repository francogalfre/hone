import { readRun } from "@hone/sdk/trace/read";
import type { RecordedRun } from "@hone/sdk/trace/schema";
import type { FindRunsToJudgeRequest, ScoreInsert, ScoreKey } from "@hone/database/scores/schema";
import { parseScorer } from "@hone/loop/judge/scorer";
import type { Judgment, Scorer } from "@hone/loop/judge/schema";

import { loadCompletedBatch } from "@/../tests/support/fixture";
import type {
  JudgeRequest,
  JudgingCollaborators,
  ListingCollaborators,
  NightlyEvent,
} from "@/schemas/nightly";

export const LEAKED_TRACE_TEXT = "TRACE-TEXT-THAT-MUST-NEVER-LEAK";

export type FakeNightly = {
  judgedRequests: JudgeRequest[];
  savedScores: ScoreInsert[];
  events: NightlyEvent[];
  scanRequests: FindRunsToJudgeRequest[];
};

export type FakeBehavior = {
  runIds: string[];
  scorers: Scorer[];
  hasRun: boolean;
  judge: (request: JudgeRequest) => Promise<Judgment>;
};

export function buildScorer(name: string, sampleRate: number): Scorer {
  const content = `---
name: ${name}
description: A scorer used in tests.
stage: run
threshold: 0.5
sampleRate: ${sampleRate}
labels:
  - name: good
    score: 1
    definition: The run is good.
    example: A good run.
  - name: bad
    score: 0
    definition: The run is bad.
    example: A bad run.
---

Judge the run.
`;

  return parseScorer({ fileName: `${name}.md`, content });
}

export function buildJudgment(scorerName: string): Judgment {
  return {
    scorerName,
    label: "good",
    score: 1,
    isPassing: true,
    reason: "The tool result proves it.",
    usage: { inputTokens: 1200, outputTokens: null },
    modelId: "recorded-judge",
  };
}

export async function loadRecordedRun(): Promise<RecordedRun> {
  const run = readRun(await loadCompletedBatch());

  if (run === undefined) {
    throw new Error("the completed fixture holds no run");
  }

  return run;
}

export function createFakeNightly(behavior: FakeBehavior, run: RecordedRun) {
  const fake: FakeNightly = { judgedRequests: [], savedScores: [], events: [], scanRequests: [] };
  const storedKeys = new Set<string>();

  const listing: ListingCollaborators = {
    loadScorers: async () => behavior.scorers,
    findRunIdsToJudge: async (request) => {
      fake.scanRequests.push(request);

      return behavior.runIds;
    },
    logEvent: (event) => fake.events.push(event),
  };

  const judging: JudgingCollaborators = {
    loadScorers: async () => behavior.scorers,
    hasScore: async (key) => storedKeys.has(toStoredKey(key)),
    loadRun: async (runId) => (behavior.hasRun ? { ...run, id: runId } : undefined),
    judge: async (request) => {
      fake.judgedRequests.push(request);

      return behavior.judge(request);
    },
    saveScore: async (score) => {
      const key = toStoredKey(score);
      const isNew = !storedKeys.has(key);

      storedKeys.add(key);
      fake.savedScores.push(score);

      return isNew;
    },
    logEvent: (event) => fake.events.push(event),
  };

  return { fake, listing, judging };
}

function toStoredKey(key: ScoreKey): string {
  return [key.runId, key.scorerName, key.scorerVersion].join("|");
}
