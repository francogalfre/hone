import { readRun } from "@hone/sdk/trace/read";

import { runIdSchema } from "@/runs/schema";
import type { OpenedRun, OpenRunRequest } from "@/runs/schema";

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
