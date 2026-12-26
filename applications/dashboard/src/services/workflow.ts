import { start } from "workflow/api";
import { HookConflictError } from "workflow/errors";

import type { StartedNightly, StartWorkflowRequest } from "@/schemas/nightly";

const START_TOKEN_PREFIX = "nightly:";
const START_TOKEN_RETENTION = "7 days";

export async function startNightlyRunOnce(request: StartWorkflowRequest): Promise<StartedNightly> {
  try {
    const run = await start(request.workflow, [request.scheduledAtIso], {
      hook: {
        token: `${START_TOKEN_PREFIX}${request.executionId}`,
        minRetention: START_TOKEN_RETENTION,
      },
    });

    return { runId: run.runId, isDuplicate: false };
  } catch (error) {
    if (HookConflictError.is(error)) {
      return { runId: error.conflictingRunId ?? null, isDuplicate: true };
    }

    throw error;
  }
}
