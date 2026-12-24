import type { RunRow } from "@hone/database/runs/schema";

const BASE_TIME_IN_MILLISECONDS = Date.UTC(2026, 11, 24, 12, 0, 0);
const TRACE_ID = "90807cb235e8c774af0bc4db32db99eb";

export function buildRowId(position: number): string {
  return `${TRACE_ID}-${position.toString(16).padStart(16, "0")}`;
}

export function buildRow(position: number): RunRow {
  const startedAt = new Date(BASE_TIME_IN_MILLISECONDS - position * 1000);

  return {
    id: buildRowId(position),
    agent: "dentist",
    conversationId: null,
    startedAt,
    endedAt: new Date(startedAt.getTime() + 2800),
    outcome: "completed",
    inputTokens: 1204,
    outputTokens: 87,
    tracePathname: `traces/${buildRowId(position)}.json`,
    createdAt: startedAt,
  };
}
