import {
  STATUS_PAYLOAD_TOO_LARGE,
  STATUS_UNAUTHORIZED,
  STATUS_UNAVAILABLE,
  TOO_LARGE_REASON,
  readLimitedBytes,
} from "@/lib/ingest";
import {
  MAXIMUM_WEBHOOK_SIZE_IN_BYTES,
  SIGNATURE_HEADER,
  isSignatureValid,
  respondWithDelivered,
  respondWithWebhookProblem,
} from "@/lib/webhook";

const UNCONFIGURED_REASON = "GITHUB_WEBHOOK_SECRET is not set. Create the GitHub App at /github.";
const UNSIGNED_REASON = "The signature is missing or wrong.";

export async function handleGithubWebhook(
  request: Request,
  secret: string | null,
): Promise<Response> {
  if (secret === null) {
    return respondWithWebhookProblem(STATUS_UNAVAILABLE, UNCONFIGURED_REASON);
  }

  const signature = request.headers.get(SIGNATURE_HEADER);

  if (signature === null) {
    return respondWithWebhookProblem(STATUS_UNAUTHORIZED, UNSIGNED_REASON);
  }

  const body = await readLimitedBytes(request, MAXIMUM_WEBHOOK_SIZE_IN_BYTES);

  if (body.kind === "too-large") {
    return respondWithWebhookProblem(STATUS_PAYLOAD_TOO_LARGE, TOO_LARGE_REASON);
  }

  if (!isSignatureValid(signature, body.bytes, secret)) {
    return respondWithWebhookProblem(STATUS_UNAUTHORIZED, UNSIGNED_REASON);
  }

  return respondWithDelivered();
}
