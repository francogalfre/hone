import type { RecordedRun, ToolStep } from "@hone/sdk/trace/schema";

const STARTED_AT = new Date("2026-12-24T10:00:00.000Z");
const ENDED_AT = new Date("2026-12-24T10:00:05.000Z");

export function createRun(overrides: Partial<RecordedRun> = {}): RecordedRun {
  return {
    id: "run-1",
    agent: "dentist",
    conversationId: null,
    startedAt: STARTED_AT,
    endedAt: ENDED_AT,
    outcome: "completed",
    failureReason: null,
    inputTokens: 100,
    outputTokens: 20,
    instructions: "You book appointments.",
    messages: [{ role: "user", text: "Book me for 8 pm." }],
    steps: [createToolStep({ name: "book", response: '{"confirmed":true}' })],
    ...overrides,
  };
}

export function createToolStep(overrides: Partial<ToolStep> = {}): ToolStep {
  return {
    kind: "tool",
    id: "step-1",
    name: "tool",
    startedAt: STARTED_AT,
    endedAt: ENDED_AT,
    outcome: "completed",
    failureReason: null,
    arguments: "{}",
    response: "ok",
    ...overrides,
  };
}
