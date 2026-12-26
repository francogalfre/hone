import { createHmac } from "node:crypto";

import { areSecretsEqual } from "@/utils/compare";

export const SIGNATURE_HEADER = "x-hub-signature-256";
export const STATUS_NO_CONTENT = 204;
export const MAXIMUM_WEBHOOK_SIZE_IN_BYTES = 4 * 1024 * 1024;
const SIGNATURE_PREFIX = "sha256=";
const HASH_ALGORITHM = "sha256";
const NO_STORE = "no-store";

export function computeSignature(body: Uint8Array, secret: string): string {
  const digest = createHmac(HASH_ALGORITHM, secret).update(body).digest("hex");

  return `${SIGNATURE_PREFIX}${digest}`;
}

export function isSignatureValid(signature: string, body: Uint8Array, secret: string): boolean {
  return areSecretsEqual(signature, computeSignature(body, secret));
}

export function respondWithWebhookProblem(status: number, reason: string): Response {
  return Response.json({ error: reason }, { status, headers: { "Cache-Control": NO_STORE } });
}

export function respondWithDelivered(): Response {
  return new Response(null, { status: STATUS_NO_CONTENT, headers: { "Cache-Control": NO_STORE } });
}
