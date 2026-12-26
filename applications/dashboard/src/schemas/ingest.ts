import type { InsertRunRequest } from "@hone/database/runs/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import type { SaveTraceRequest } from "@/schemas/runs";

export type LoggedEvent = { name: string; errorName: string };

export type IngestCollaborators = {
  expectedToken: string;
  saveTrace: (request: SaveTraceRequest) => Promise<void>;
  saveRun: (request: InsertRunRequest) => Promise<void>;
  logEvent: (event: LoggedEvent) => void;
};

export type BytesReading = { kind: "bytes"; bytes: Uint8Array } | { kind: "too-large" };

export type BodyReading = { kind: "text"; text: string } | { kind: "too-large" };

export type BatchParsing =
  | { kind: "batch"; batch: SpanBatch }
  | { kind: "invalid"; reason: string };
