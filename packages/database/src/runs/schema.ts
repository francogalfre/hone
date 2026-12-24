import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

import type { RecordedRun } from "@hone/sdk/trace/schema";

import type { runs, steps } from "@hone/database/runs/table";

export type RunRow = InferSelectModel<typeof runs>;

export type StepRow = InferSelectModel<typeof steps>;

export type StepInsert = InferInsertModel<typeof steps>;

export type RunCursor = { startedAt: Date; id: string };

export type InsertRunRequest = { run: RecordedRun; tracePathname: string };

export type ListRunsRequest = { limit: number; before?: RunCursor };
