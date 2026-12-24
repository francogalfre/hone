import { z } from "zod";

import type { RunRow } from "@hone/database/runs/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";
import type { RecordedMessage, RecordedRun } from "@hone/sdk/trace/schema";

import { CURSOR_PATTERN, RUN_ID_PATTERN } from "@/runs/limits";

export const runIdSchema = z.string().regex(RUN_ID_PATTERN);

export const cursorTextSchema = z.string().regex(CURSOR_PATTERN);

export type RunPage = { rows: RunRow[]; olderCursor: string | undefined };

export type OpenRunRequest = {
  id: string;
  findRow: (id: string) => Promise<RunRow | undefined>;
  loadTrace: (pathname: string) => Promise<SpanBatch | undefined>;
};

export type OpenedRun = { row: RunRow; run: RecordedRun | undefined };

export type NumberedMessage = { position: number; message: RecordedMessage };
