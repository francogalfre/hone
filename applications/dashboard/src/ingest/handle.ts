import { readLimitedBody } from "@/ingest/body";
import { TOO_LARGE_REASON, UNAUTHORIZED_REASON } from "@/ingest/messages";
import { parseBatch } from "@/ingest/parse";
import { respondWithProblem } from "@/ingest/respond";
import type { IngestCollaborators } from "@/ingest/schema";
import { STATUS_BAD_REQUEST, STATUS_PAYLOAD_TOO_LARGE, STATUS_UNAUTHORIZED } from "@/ingest/status";
import { storeBatch } from "@/ingest/store";
import { isTokenValid } from "@/ingest/token";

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
