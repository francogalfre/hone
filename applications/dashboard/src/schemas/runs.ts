import { z } from "zod";

import type { ListRunsRequest, RunCursor, RunRow } from "@hone/database/runs/schema";
import type { RecordedRun } from "@hone/sdk/trace/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

const RUN_ID_PATTERN = /^[0-9a-f]{32}-[0-9a-f]{16}$/;
const CURSOR_PATTERN = /^\d{1,13}\.[0-9a-f]{32}-[0-9a-f]{16}$/;

export const runIdSchema = z.string().regex(RUN_ID_PATTERN);

export const cursorTextSchema = z.string().regex(CURSOR_PATTERN);

export type RunPage = { rows: RunRow[]; olderCursor: string | undefined };

export type LoadRunPageRequest = {
  listRows: (request: ListRunsRequest) => Promise<RunRow[]>;
  before: RunCursor | undefined;
};

export type OpenRunRequest = {
  id: string;
  findRow: (id: string) => Promise<RunRow | undefined>;
  loadTrace: (pathname: string) => Promise<SpanBatch | undefined>;
};

export type OpenedRun = { row: RunRow; run: RecordedRun | undefined };

export type SaveTraceRequest = { pathname: string; batch: SpanBatch };

export type TraceStorage = {
  saveTrace: (request: SaveTraceRequest) => Promise<void>;
  loadTrace: (pathname: string) => Promise<SpanBatch | undefined>;
};
