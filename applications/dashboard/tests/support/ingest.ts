import type { InsertRunRequest } from "@hone/database/runs/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import { INGEST_TOKEN } from "@/../tests/support/fixture";
import type { IngestCollaborators, LoggedEvent } from "@/schemas/ingest";

export const LEAKED_TEXT = "TRACE-TEXT-THAT-MUST-NEVER-LEAK";

class FakeStorageError extends Error {
  override name = "FakeStorageError";
}

export type FakeBehavior = { isTraceStorageDown: boolean; isDatabaseDown: boolean };

export type FakeIngest = {
  collaborators: IngestCollaborators;
  traces: Map<string, SpanBatch>;
  runs: InsertRunRequest[];
  events: LoggedEvent[];
};

export const HEALTHY: FakeBehavior = { isTraceStorageDown: false, isDatabaseDown: false };

export function createFakeIngest(behavior: FakeBehavior = HEALTHY): FakeIngest {
  const traces = new Map<string, SpanBatch>();
  const runs: InsertRunRequest[] = [];
  const events: LoggedEvent[] = [];

  const collaborators: IngestCollaborators = {
    expectedToken: INGEST_TOKEN,
    saveTrace: async (request) => {
      if (behavior.isTraceStorageDown) throw new FakeStorageError(LEAKED_TEXT);

      if (!traces.has(request.pathname)) traces.set(request.pathname, request.batch);
    },
    saveRun: async (request) => {
      if (behavior.isDatabaseDown) throw new FakeStorageError(LEAKED_TEXT);

      if (!runs.some((saved) => saved.run.id === request.run.id)) runs.push(request);
    },
    logEvent: (event) => events.push(event),
  };

  return { collaborators, traces, runs, events };
}

export function buildRequest(body: BodyInit | null, headers: HeadersInit = {}): Request {
  return new Request("http://localhost/api/ingest", {
    method: "POST",
    headers: { authorization: `Bearer ${INGEST_TOKEN}`, ...headers },
    body,
  });
}
