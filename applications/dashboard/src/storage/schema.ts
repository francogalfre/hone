import type { SpanBatch } from "@hone/sdk/wire/schema";

export type SaveTraceRequest = { pathname: string; batch: SpanBatch };

export type TraceStorage = {
  saveTrace: (request: SaveTraceRequest) => Promise<void>;
  loadTrace: (pathname: string) => Promise<SpanBatch | undefined>;
};
