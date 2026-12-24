import { BEARER_CHALLENGE, NO_STORE } from "@/ingest/limits";
import { STATUS_ACCEPTED, STATUS_UNAUTHORIZED } from "@/ingest/status";

export function respondWithProblem(status: number, reason: string): Response {
  const headers = new Headers({ "Cache-Control": NO_STORE });

  if (status === STATUS_UNAUTHORIZED) {
    headers.set("WWW-Authenticate", BEARER_CHALLENGE);
  }

  return Response.json({ error: reason }, { status, headers });
}

export function respondWithAcceptedRun(runId: string): Response {
  return Response.json(
    { runId },
    { status: STATUS_ACCEPTED, headers: { "Cache-Control": NO_STORE } },
  );
}
