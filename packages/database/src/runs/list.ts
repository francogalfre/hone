import { and, desc, eq, lt, or } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { ListRunsRequest, RunCursor, RunRow } from "@hone/database/runs/schema";
import { runs } from "@hone/database/runs/table";

function isOlderThan(cursor: RunCursor | undefined): SQL | undefined {
  if (cursor === undefined) {
    return undefined;
  }

  return or(
    lt(runs.startedAt, cursor.startedAt),
    and(eq(runs.startedAt, cursor.startedAt), lt(runs.id, cursor.id)),
  );
}

export async function listRuns(
  database: HoneDatabase,
  request: ListRunsRequest,
): Promise<RunRow[]> {
  return database
    .select()
    .from(runs)
    .where(isOlderThan(request.before))
    .orderBy(desc(runs.startedAt), desc(runs.id))
    .limit(request.limit);
}
