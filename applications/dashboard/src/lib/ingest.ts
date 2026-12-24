import type { ZodError } from "zod";

import { MAXIMUM_BATCH_SIZE_IN_BYTES } from "@hone/sdk/wire/limits";
import { spanBatchSchema } from "@hone/sdk/wire/schema";

import type { BatchParsing, BodyReading, BytesReading } from "@/schemas/ingest";
import { areSecretsEqual } from "@/utils/compare";

export const STATUS_ACCEPTED = 202;
export const STATUS_BAD_REQUEST = 400;
export const STATUS_UNAUTHORIZED = 401;
export const STATUS_PAYLOAD_TOO_LARGE = 413;
export const STATUS_UNPROCESSABLE = 422;
export const STATUS_UNAVAILABLE = 503;
export const UNAUTHORIZED_REASON = "The ingest token is missing or wrong.";
export const TOO_LARGE_REASON = "The batch is larger than the size cap.";

const NOT_JSON_REASON = "The body is not valid JSON.";
const ROOT_PATH_LABEL = "body";
const ISSUE_PATH_SEPARATOR = ".";
const BEARER_HEADER_PATTERN = /^bearer +(\S+)$/i;
const BEARER_CHALLENGE = "Bearer";
const NO_STORE = "no-store";
const TOO_LARGE = { kind: "too-large" } as const;

export function isTokenValid(authorizationHeader: string | null, expectedToken: string): boolean {
  if (authorizationHeader === null) {
    return false;
  }

  const match = BEARER_HEADER_PATTERN.exec(authorizationHeader);
  const givenToken = match?.[1];

  if (givenToken === undefined) {
    return false;
  }

  return areSecretsEqual(givenToken, expectedToken);
}

export async function readLimitedBody(request: Request): Promise<BodyReading> {
  const reading = await readLimitedBytes(request, MAXIMUM_BATCH_SIZE_IN_BYTES);

  if (reading.kind === "too-large") {
    return TOO_LARGE;
  }

  return { kind: "text", text: new TextDecoder().decode(reading.bytes) };
}

export async function readLimitedBytes(
  request: Request,
  maximumSizeInBytes: number,
): Promise<BytesReading> {
  if (isDeclaredTooLarge(request.headers.get("content-length"), maximumSizeInBytes)) {
    return TOO_LARGE;
  }

  if (request.body === null) {
    return { kind: "bytes", bytes: new Uint8Array() };
  }

  return readStreamWithinLimit(request.body, maximumSizeInBytes);
}

function isDeclaredTooLarge(contentLength: string | null, maximumSizeInBytes: number): boolean {
  if (contentLength === null) {
    return false;
  }

  return Number(contentLength) > maximumSizeInBytes;
}

async function readStreamWithinLimit(
  stream: ReadableStream<Uint8Array>,
  maximumSizeInBytes: number,
): Promise<BytesReading> {
  const chunks: Uint8Array[] = [];
  let totalSizeInBytes = 0;

  for await (const chunk of stream) {
    totalSizeInBytes += chunk.byteLength;

    if (totalSizeInBytes > maximumSizeInBytes) {
      return TOO_LARGE;
    }

    chunks.push(chunk);
  }

  return { kind: "bytes", bytes: Buffer.concat(chunks) };
}

export function parseBatch(text: string): BatchParsing {
  try {
    return validateBatch(JSON.parse(text));
  } catch {
    return { kind: "invalid", reason: NOT_JSON_REASON };
  }
}

function validateBatch(content: ReturnType<typeof JSON.parse>): BatchParsing {
  const parsed = spanBatchSchema.safeParse(content);

  if (parsed.success) {
    return { kind: "batch", batch: parsed.data };
  }

  return { kind: "invalid", reason: describeFirstIssue(parsed.error.issues) };
}

function describeFirstIssue(issues: ZodError["issues"]): string {
  const [issue] = issues;

  if (issue === undefined) {
    return NOT_JSON_REASON;
  }

  const path = issue.path.length === 0 ? ROOT_PATH_LABEL : issue.path.join(ISSUE_PATH_SEPARATOR);

  return `${path}: ${issue.message}`;
}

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
