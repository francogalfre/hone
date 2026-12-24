import type { RecordedRun } from "@hone/sdk/trace/schema";

import { CLOCK_TOLERANCE_IN_MILLISECONDS, EARLIEST_RUN_TIME } from "@/ingest/limits";
import { TIME_OUT_OF_RANGE_REASON, UNSAFE_RUN_ID_REASON } from "@/ingest/messages";
import { runIdSchema } from "@/runs/schema";

export function findRunProblem(run: RecordedRun): string | undefined {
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
