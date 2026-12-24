import { spanBatchSchema, spanSchema } from "@hone/sdk/wire/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";
import { z } from "zod";

const FIXTURE_DIRECTORY = import.meta.dir;

export async function loadBatch(name: string): Promise<SpanBatch> {
  const content = await Bun.file(`${FIXTURE_DIRECTORY}/${name}.json`).json();
  const batch = spanBatchSchema.safeParse(content);

  if (batch.success) return batch.data;

  const spans = z.array(spanSchema).parse(content);

  return { resourceSpans: [{ scopeSpans: [{ spans }] }] };
}
