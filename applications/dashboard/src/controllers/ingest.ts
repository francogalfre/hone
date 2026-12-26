import { redactBatch } from "@hone/sdk/redact/batch";
import { readRun } from "@hone/sdk/trace/read";
import type { RecordedRun } from "@hone/sdk/trace/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import { readEnvironment } from "@/lib/environment";
import {
  STATUS_BAD_REQUEST,
  STATUS_PAYLOAD_TOO_LARGE,
  STATUS_UNAUTHORIZED,
  STATUS_UNAVAILABLE,
  STATUS_UNPROCESSABLE,
  TOO_LARGE_REASON,
  UNAUTHORIZED_REASON,
  isTokenValid,
  parseBatch,
  readLimitedBody,
  respondWithAcceptedRun,
  respondWithProblem,
} from "@/lib/ingest";
import type { IngestCollaborators, LoggedEvent } from "@/schemas/ingest";
import { runIdSchema } from "@/schemas/runs";
import { buildTracePathname, createBlobStorage } from "@/services/blob";
import { saveRunRow } from "@/services/database";

const TRACE_FAILURE_EVENT = "ingest.trace_save_failed";
const RUN_FAILURE_EVENT = "ingest.run_save_failed";
const UNKNOWN_ERROR_NAME = "UnknownError";
const NO_RUN_REASON = "The batch holds no run: it has no invoke_agent span.";
const UNSAFE_RUN_ID_REASON = "The run id is not made of lowercase hexadecimal characters.";
const TIME_OUT_OF_RANGE_REASON = "A span time is before 2020 or in the future.";
const UNAVAILABLE_REASON = "Hone could not store the run. Try again later.";
const EARLIEST_RUN_TIME = new Date("2020-01-01T00:00:00Z");
const CLOCK_TOLERANCE_IN_MILLISECONDS = 86_400_000;

export function createIngestCollaborators(): IngestCollaborators {
  const environment = readEnvironment(process.env);
  const storage = createBlobStorage(environment.blobReadWriteToken);

  return {
    expectedToken: environment.ingestToken,
    saveTrace: storage.saveTrace,
    saveRun: saveRunRow,
    logEvent: writeEventToStandardError,
  };
}

function writeEventToStandardError(event: LoggedEvent): void {
  process.stderr.write(`${JSON.stringify(event)}\n`);
}

export async function handleIngest(
  request: Request,
  collaborators: IngestCollaborators,
): Promise<Response> {
  if (!isTokenValid(request.headers.get("authorization"), collaborators.expectedToken)) {
    return respondWithProblem(STATUS_UNAUTHORIZED, UNAUTHORIZED_REASON);
  }

  const body = await readLimitedBody(request);

  if (body.kind === "too-large") {
    return respondWithProblem(STATUS_PAYLOAD_TOO_LARGE, TOO_LARGE_REASON);
  }

  const parsing = parseBatch(body.text);

  if (parsing.kind === "invalid") {
    return respondWithProblem(STATUS_BAD_REQUEST, parsing.reason);
  }

  return storeBatch(parsing.batch, collaborators);
}

async function storeBatch(batch: SpanBatch, collaborators: IngestCollaborators): Promise<Response> {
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

function findRunProblem(run: RecordedRun): string | undefined {
  if (!runIdSchema.safeParse(run.id).success) {
    return UNSAFE_RUN_ID_REASON;
  }

  const timedRecords = [run, ...run.steps];
  const hasPlausibleTimes = timedRecords.every(
    (record) => isPlausibleTime(record.startedAt) && isPlausibleTime(record.endedAt),
  );

  return hasPlausibleTimes ? undefined : TIME_OUT_OF_RANGE_REASON;
}

function isPlausibleTime(time: Date): boolean {
  const latestTimeInMilliseconds = Date.now() + CLOCK_TOLERANCE_IN_MILLISECONDS;

  return (
    time.getTime() >= EARLIEST_RUN_TIME.getTime() && time.getTime() <= latestTimeInMilliseconds
  );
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

async function attemptToSave(
  collaborators: IngestCollaborators,
  eventName: string,
  save: () => Promise<void>,
): Promise<boolean> {
  try {
    await save();

    return true;
  } catch (error) {
    const errorName = error instanceof Error ? error.name : UNKNOWN_ERROR_NAME;

    collaborators.logEvent({ name: eventName, errorName });

    return false;
  }
}
