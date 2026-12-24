import { MAXIMUM_BATCH_SIZE_IN_BYTES } from "@hone/sdk/wire/limits";

import type { BodyReading } from "@/ingest/schema";

const TOO_LARGE: BodyReading = { kind: "too-large" };

export async function readLimitedBody(request: Request): Promise<BodyReading> {
  if (isDeclaredTooLarge(request.headers.get("content-length"))) {
    return TOO_LARGE;
  }

  if (request.body === null) {
    return { kind: "text", text: "" };
  }

  return readStreamWithinLimit(request.body);
}

function isDeclaredTooLarge(contentLength: string | null): boolean {
  if (contentLength === null) {
    return false;
  }

  return Number(contentLength) > MAXIMUM_BATCH_SIZE_IN_BYTES;
}

async function readStreamWithinLimit(stream: ReadableStream<Uint8Array>): Promise<BodyReading> {
  const chunks: Uint8Array[] = [];
  let totalSizeInBytes = 0;

  for await (const chunk of stream) {
    totalSizeInBytes += chunk.byteLength;

    if (totalSizeInBytes > MAXIMUM_BATCH_SIZE_IN_BYTES) {
      return TOO_LARGE;
    }

    chunks.push(chunk);
  }

  return { kind: "text", text: new TextDecoder().decode(Buffer.concat(chunks)) };
}
