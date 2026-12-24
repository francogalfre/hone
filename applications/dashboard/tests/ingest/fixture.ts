import { join } from "node:path";

import { spanBatchSchema } from "@hone/sdk/wire/schema";
import type { Attribute, SpanBatch } from "@hone/sdk/wire/schema";
import { mapSpans } from "@hone/sdk/wire/map";

const FIXTURE_PATH = join(
  import.meta.dir,
  "../../../../packages/sdk/tests/fixtures/completed.json",
);

export const COMPLETED_RUN_ID = "90807cb235e8c774af0bc4db32db99eb-6ac08d3fd8fd5706";
export const COMPLETED_ROOT_SPAN_ID = "6ac08d3fd8fd5706";
export const INGEST_TOKEN = "t".repeat(40);

export async function loadCompletedBatch(): Promise<SpanBatch> {
  return spanBatchSchema.parse(await Bun.file(FIXTURE_PATH).json());
}

export function addRootAttribute(batch: SpanBatch, attribute: Attribute): SpanBatch {
  return mapSpans(batch, (span) =>
    span.spanId === COMPLETED_ROOT_SPAN_ID
      ? { ...span, attributes: [...span.attributes, attribute] }
      : span,
  );
}

export function replaceTraceId(batch: SpanBatch, traceId: string): SpanBatch {
  return mapSpans(batch, (span) => ({ ...span, traceId }));
}

export function replaceRootSpanId(batch: SpanBatch, spanId: string): SpanBatch {
  return mapSpans(batch, (span) =>
    span.spanId === COMPLETED_ROOT_SPAN_ID ? { ...span, spanId } : span,
  );
}
