import { get } from "@vercel/blob";

import { spanBatchSchema } from "@hone/sdk/wire/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import { TRACE_ACCESS } from "@/storage/limits";

export async function readTrace(token: string, pathname: string): Promise<SpanBatch | undefined> {
  const found = await get(pathname, { access: TRACE_ACCESS, useCache: false, token });

  if (found === null || found.stream === null) {
    return undefined;
  }

  const content = await new Response(found.stream).json();

  return spanBatchSchema.parse(content);
}
