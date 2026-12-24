import type { SpanBatch } from "@hone/sdk/wire/schema";
import { redactSpan } from "@hone/sdk/redact/span";
import { mapSpans } from "@hone/sdk/wire/map";

export function redactBatch(batch: SpanBatch): SpanBatch {
  return mapSpans(batch, redactSpan);
}
