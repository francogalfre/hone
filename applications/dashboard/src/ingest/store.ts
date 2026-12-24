import { readRun } from "@hone/sdk/trace/read";
import { redactBatch } from "@hone/sdk/redact/batch";
import type { RecordedRun } from "@hone/sdk/trace/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import { attemptToSave } from "@/ingest/attempt";
import { RUN_FAILURE_EVENT, TRACE_FAILURE_EVENT } from "@/ingest/events";
import { NO_RUN_REASON, UNAVAILABLE_REASON } from "@/ingest/messages";
import { respondWithAcceptedRun, respondWithProblem } from "@/ingest/respond";
import type { IngestCollaborators } from "@/ingest/schema";
import { STATUS_BAD_REQUEST, STATUS_UNAVAILABLE, STATUS_UNPROCESSABLE } from "@/ingest/status";
import { findRunProblem } from "@/ingest/validate";
import { buildTracePathname } from "@/storage/pathname";

export async function storeBatch(
  batch: SpanBatch,
  collaborators: IngestCollaborators,
): Promise<Response> {
  const redactedBatch = redactBatch(batch);
  const run = readRun(redactedBatch);

  if (run === undefined) {
    return respondWithProblem(STATUS_UNPROCESSABLE, NO_RUN_REASON);
  }

  const problem = findRunProblem(run);

  if (problem !== undefined) {
    return respondWithProblem(STATUS_BAD_REQUEST, problem);
  }

  return persistRun(run, redactedBatch, collaborators);
}

async function persistRun(
  run: RecordedRun,
  redactedBatch: SpanBatch,
  collaborators: IngestCollaborators,
): Promise<Response> {
  const tracePathname = buildTracePathname(run.id);

  const isTraceSaved = await attemptToSave(collaborators, TRACE_FAILURE_EVENT, () =>
    collaborators.saveTrace({ pathname: tracePathname, batch: redactedBatch }),
  );

  if (!isTraceSaved) {
    return respondWithProblem(STATUS_UNAVAILABLE, UNAVAILABLE_REASON);
  }

  const isRunSaved = await attemptToSave(collaborators, RUN_FAILURE_EVENT, () =>
    collaborators.saveRun({ run, tracePathname }),
  );

  if (!isRunSaved) {
    return respondWithProblem(STATUS_UNAVAILABLE, UNAVAILABLE_REASON);
  }

  return respondWithAcceptedRun(run.id);
}
