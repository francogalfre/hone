import type { RunCursor } from "@hone/database/runs/schema";
import { readRun } from "@hone/sdk/trace/read";

import { readEnvironment } from "@/lib/environment";
import { runIdSchema } from "@/schemas/runs";
import type { LoadRunPageRequest, OpenedRun, OpenRunRequest, RunPage } from "@/schemas/runs";
import { createBlobStorage } from "@/services/blob";
import { findRunRow, listRunRows } from "@/services/database";
import { RUNS_PER_PAGE, splitRowsIntoPage } from "@/utils/cursor";

export function loadNewestRuns(before: RunCursor | undefined): Promise<RunPage> {
  return loadRunPage({ listRows: listRunRows, before });
}

export function openStoredRun(id: string): Promise<OpenedRun | undefined> {
  const storage = createBlobStorage(readEnvironment(process.env).blobReadWriteToken);

  return openRun({ id, findRow: findRunRow, loadTrace: storage.loadTrace });
}

export async function loadRunPage(request: LoadRunPageRequest): Promise<RunPage> {
  const limit = RUNS_PER_PAGE + 1;
  const rows = await request.listRows(
    request.before === undefined ? { limit } : { limit, before: request.before },
  );

  return splitRowsIntoPage(rows);
}

export async function openRun(request: OpenRunRequest): Promise<OpenedRun | undefined> {
  if (!runIdSchema.safeParse(request.id).success) {
    return undefined;
  }

  const row = await request.findRow(request.id);

  if (row === undefined) {
    return undefined;
  }

  const batch = await request.loadTrace(row.tracePathname);

  return { row, run: batch === undefined ? undefined : readRun(batch) };
}
