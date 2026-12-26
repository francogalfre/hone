import { readCronSecret } from "@/lib/environment";
import {
  STATUS_BAD_REQUEST,
  STATUS_UNAUTHORIZED,
  STATUS_UNAVAILABLE,
  isTokenValid,
  respondWithProblem,
} from "@/lib/ingest";
import { scheduleHeadersSchema } from "@/schemas/nightly";
import type { NightlyRouteCollaborators } from "@/schemas/nightly";
import { startNightlyRunOnce } from "@/services/workflow";
import { judgeNightlyRuns } from "@/workflows/nightly";

const STATUS_ACCEPTED = 202;
const UNCONFIGURED_REASON = "CRON_SECRET is not set. Set it to at least 16 random characters.";
const UNAUTHORIZED_REASON = "The schedule secret is missing or wrong.";
const BAD_HEADERS_REASON = "The request does not come from a Vercel Schedule run.";
const SCHEDULE_ID_HEADER = "ce-id";
const SCHEDULED_AT_HEADER = "ce-vssscheduledat";
const NO_STORE = "no-store";

export function createNightlyRouteCollaborators(): NightlyRouteCollaborators {
  return {
    cronSecret: readCronSecret(process.env),
    startNightly: (request) => startNightlyRunOnce({ ...request, workflow: judgeNightlyRuns }),
  };
}

export async function handleNightlyRequest(
  request: Request,
  collaborators: NightlyRouteCollaborators,
): Promise<Response> {
  if (collaborators.cronSecret === null) {
    return respondWithProblem(STATUS_UNAVAILABLE, UNCONFIGURED_REASON);
  }

  if (!isTokenValid(request.headers.get("authorization"), collaborators.cronSecret)) {
    return respondWithProblem(STATUS_UNAUTHORIZED, UNAUTHORIZED_REASON);
  }

  const headers = scheduleHeadersSchema.safeParse({
    executionId: request.headers.get(SCHEDULE_ID_HEADER),
    scheduledAt: request.headers.get(SCHEDULED_AT_HEADER),
  });

  if (!headers.success) {
    return respondWithProblem(STATUS_BAD_REQUEST, BAD_HEADERS_REASON);
  }

  const started = await collaborators.startNightly({
    executionId: headers.data.executionId,
    scheduledAtIso: headers.data.scheduledAt,
  });

  return Response.json(started, {
    status: STATUS_ACCEPTED,
    headers: { "Cache-Control": NO_STORE },
  });
}
