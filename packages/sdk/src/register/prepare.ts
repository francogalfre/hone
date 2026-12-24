import { JsonTraceSerializer } from "@opentelemetry/otlp-transformer";

import type { ReadableSpan } from "@opentelemetry/sdk-trace-base";

import { parseJsonText } from "@hone/sdk/json/parse";
import { redactBatch } from "@hone/sdk/redact/batch";
import { readRun } from "@hone/sdk/trace/read";
import { compactBatch } from "@hone/sdk/wire/compact";
import {
  MAXIMUM_BATCH_SIZE_IN_BYTES,
  MAXIMUM_UNCOMPACTED_SIZE_IN_BYTES,
} from "@hone/sdk/wire/limits";
import { spanBatchSchema } from "@hone/sdk/wire/schema";

export function prepareBody(spans: ReadableSpan[]): string | undefined {
  const serialized = JsonTraceSerializer.serializeRequest(spans);

  if (serialized === undefined || serialized.byteLength > MAXIMUM_UNCOMPACTED_SIZE_IN_BYTES) {
    return undefined;
  }

  const parsed = spanBatchSchema.safeParse(parseJsonText(new TextDecoder().decode(serialized)));

  if (!parsed.success || readRun(parsed.data) === undefined) return undefined;

  const body = JSON.stringify(redactBatch(compactBatch(parsed.data)));

  return new TextEncoder().encode(body).byteLength > MAXIMUM_BATCH_SIZE_IN_BYTES ? undefined : body;
}
