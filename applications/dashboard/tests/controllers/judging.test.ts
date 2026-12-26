import { describe, expect, test } from "bun:test";

import { JudgeAnswerError, JudgeModelError } from "@hone/loop/judge/error";
import type { RecordedRun } from "@hone/sdk/trace/schema";

import { judgeCandidate, listCandidates } from "@/controllers/judging";
import { LOOK_BACK_IN_MILLISECONDS, MAXIMUM_JUDGMENTS_PER_NIGHT } from "@/lib/nightly";
import {
  LEAKED_TRACE_TEXT,
  buildJudgment,
  buildScorer,
  createFakeNightly,
  loadRecordedRun,
} from "@/../tests/support/nightly";
import type { FakeBehavior } from "@/../tests/support/nightly";

const SCHEDULED_AT = "2026-12-25T03:00:00.000Z";
const RUN_ID = "a".repeat(32) + "-" + "b".repeat(16);
const CANDIDATE = { runId: RUN_ID, scorerName: "task" };

function behaviorWith(overrides: Partial<FakeBehavior> = {}): FakeBehavior {
  return {
    runIds: [RUN_ID],
    scorers: [buildScorer("task", 1)],
    hasRun: true,
    judge: async (request) => buildJudgment(request.scorer.name),
    ...overrides,
  };
}

function failWith(error: Error): FakeBehavior["judge"] {
  return async () => {
    throw error;
  };
}

function buildRunIds(count: number): string[] {
  return Array.from(
    { length: count },
    (_, index) => `${index.toString(16).padStart(32, "0")}-${"c".repeat(16)}`,
  );
}

let recordedRun: RecordedRun;

async function setup(overrides: Partial<FakeBehavior> = {}) {
  recordedRun ??= await loadRecordedRun();

  return createFakeNightly(behaviorWith(overrides), recordedRun);
}

describe("listCandidates", () => {
  test("lists the sampled runs of each scorer and none for a rate of 0", async () => {
    const { listing } = await setup({ scorers: [buildScorer("task", 1), buildScorer("tone", 0)] });

    const result = await listCandidates({ scheduledAtIso: SCHEDULED_AT }, listing);

    expect(result.candidates).toEqual([{ runId: RUN_ID, scorerName: "task" }]);
  });

  test("asks for runs since the look back, by scorer name and version", async () => {
    const scorer = buildScorer("task", 1);
    const { fake, listing } = await setup({ scorers: [scorer] });

    await listCandidates({ scheduledAtIso: SCHEDULED_AT }, listing);

    const [request] = fake.scanRequests;
    const expectedStart = new Date(Date.parse(SCHEDULED_AT) - LOOK_BACK_IN_MILLISECONDS);

    expect(request?.scorerName).toBe("task");
    expect(request?.scorerVersion).toBe(scorer.version);
    expect(request?.startedSince).toEqual(expectedStart);
  });

  test("picks the same runs when the same night runs again", async () => {
    const runIds = buildRunIds(200);
    const { listing } = await setup({ runIds, scorers: [buildScorer("task", 0.25)] });

    const first = await listCandidates({ scheduledAtIso: SCHEDULED_AT }, listing);
    const second = await listCandidates({ scheduledAtIso: SCHEDULED_AT }, listing);

    expect(first.candidates.length).toBeGreaterThan(0);
    expect(second).toEqual(first);
  });

  test("keeps the cap and logs how many runs were left out", async () => {
    const runIds = buildRunIds(MAXIMUM_JUDGMENTS_PER_NIGHT + 30);
    const { fake, listing } = await setup({ runIds });

    const result = await listCandidates({ scheduledAtIso: SCHEDULED_AT }, listing);

    expect(result.candidates).toHaveLength(MAXIMUM_JUDGMENTS_PER_NIGHT);
    expect(fake.events).toEqual([
      {
        name: "nightly.cap_reached",
        fields: {
          eligibleCount: MAXIMUM_JUDGMENTS_PER_NIGHT + 30,
          maximumJudgments: MAXIMUM_JUDGMENTS_PER_NIGHT,
        },
      },
    ]);
  });
});

describe("judgeCandidate", () => {
  test("judges the run and stores the score with the scorer version", async () => {
    const scorer = buildScorer("task", 1);
    const { fake, judging } = await setup({ scorers: [scorer] });

    const outcome = await judgeCandidate(CANDIDATE, judging);

    expect(outcome).toBe("judged");
    expect(fake.savedScores).toHaveLength(1);
    expect(fake.savedScores[0]).toMatchObject({
      runId: RUN_ID,
      scorerName: "task",
      scorerVersion: scorer.version,
      label: "good",
      isPassing: true,
      inputTokens: 1200,
      outputTokens: null,
      modelId: "recorded-judge",
    });
  });

  test("does not judge a run twice when the night runs again", async () => {
    const { fake, judging } = await setup();

    const first = await judgeCandidate(CANDIDATE, judging);
    const second = await judgeCandidate(CANDIDATE, judging);

    expect([first, second]).toEqual(["judged", "already-judged"]);
    expect(fake.judgedRequests).toHaveLength(1);
  });

  test("skips a run whose trace is gone and logs it", async () => {
    const { fake, judging } = await setup({ hasRun: false });

    const outcome = await judgeCandidate(CANDIDATE, judging);

    expect(outcome).toBe("trace-missing");
    expect(fake.judgedRequests).toHaveLength(0);
    expect(fake.events[0]?.name).toBe("nightly.trace_missing");
  });

  test("skips a scorer that no longer exists", async () => {
    const { fake, judging } = await setup({ scorers: [buildScorer("tone", 1)] });

    expect(await judgeCandidate(CANDIDATE, judging)).toBe("scorer-missing");
    expect(fake.judgedRequests).toHaveLength(0);
  });

  test("goes on after an answer that cannot be used and logs without trace text", async () => {
    const error = new JudgeAnswerError({
      scorerName: "task",
      runId: RUN_ID,
      problem: "the answer did not match the answer schema",
      usage: null,
    });
    const { fake, judging } = await setup({ judge: failWith(error) });

    const outcome = await judgeCandidate(CANDIDATE, judging);

    expect(outcome).toBe("failed");
    expect(fake.savedScores).toHaveLength(0);
    expect(fake.events).toEqual([
      {
        name: "nightly.judgment_failed",
        fields: { ...CANDIDATE, errorName: "JudgeAnswerError", willRetry: false },
      },
    ]);
    expect(JSON.stringify(fake.events)).not.toContain(LEAKED_TRACE_TEXT);
  });

  test("goes on after a model failure that is not retryable", async () => {
    const error = new JudgeModelError({
      scorerName: "task",
      runId: RUN_ID,
      failureName: "AI_APICallError",
      statusCode: 401,
      isRetryable: false,
    });
    const { fake, judging } = await setup({ judge: failWith(error) });

    expect(await judgeCandidate(CANDIDATE, judging)).toBe("failed");
    expect(fake.events[0]?.fields).toMatchObject({
      errorName: "JudgeModelError",
      willRetry: false,
    });
  });

  test("throws a retryable model failure so the step retries, and logs it", async () => {
    const error = new JudgeModelError({
      scorerName: "task",
      runId: RUN_ID,
      failureName: "AI_APICallError",
      statusCode: 503,
      isRetryable: true,
    });
    const { fake, judging } = await setup({ judge: failWith(error) });

    await expect(judgeCandidate(CANDIDATE, judging)).rejects.toBe(error);
    expect(fake.events[0]?.fields).toMatchObject({ willRetry: true });
    expect(fake.savedScores).toHaveLength(0);
  });

  test("throws any other failure without logging it", async () => {
    const { fake, judging } = await setup({ judge: failWith(new Error("database is down")) });

    await expect(judgeCandidate(CANDIDATE, judging)).rejects.toThrow("database is down");
    expect(fake.events).toEqual([]);
  });
});
