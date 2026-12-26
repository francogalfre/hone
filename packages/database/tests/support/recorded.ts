import type { RecordedRun, RecordedStep } from "@hone/sdk/trace/schema";

import type { ScoreInsert } from "@hone/database/scores/schema";

const BASE_TIME_IN_MILLISECONDS = Date.UTC(2026, 11, 24, 12, 0, 0);

export function buildModelStep(position: number): RecordedStep {
  return {
    kind: "model",
    id: `step-${position}`,
    name: "claude-sonnet",
    startedAt: new Date(BASE_TIME_IN_MILLISECONDS),
    endedAt: new Date(BASE_TIME_IN_MILLISECONDS + 1000),
    outcome: "completed",
    failureReason: null,
    inputTokens: 10,
    outputTokens: 5,
    answer: "private answer text",
  };
}

export function buildToolStep(position: number): RecordedStep {
  return {
    kind: "tool",
    id: `step-${position}`,
    name: "bookAppointment",
    startedAt: new Date(BASE_TIME_IN_MILLISECONDS),
    endedAt: new Date(BASE_TIME_IN_MILLISECONDS + 500),
    outcome: "failed",
    failureReason: "private failure text",
    arguments: "private arguments",
    response: null,
  };
}

export function buildRun(id: string, startedAt: Date): RecordedRun {
  return {
    id,
    agent: "dentist",
    conversationId: null,
    startedAt,
    endedAt: new Date(startedAt.getTime() + 2000),
    outcome: "completed",
    failureReason: null,
    inputTokens: 10,
    outputTokens: 5,
    instructions: "private instructions",
    messages: [{ role: "user", text: "private message" }],
    steps: [buildModelStep(0), buildToolStep(1)],
  };
}

export function buildStartTime(offsetInSeconds: number): Date {
  return new Date(BASE_TIME_IN_MILLISECONDS + offsetInSeconds * 1000);
}

export function buildScore(runId: string, scorerName: string, scorerVersion: string): ScoreInsert {
  return {
    runId,
    scorerName,
    scorerVersion,
    label: "done",
    score: 1,
    isPassing: true,
    reason: "private reason text",
    inputTokens: 1200,
    outputTokens: null,
    modelId: "recorded-judge",
  };
}
