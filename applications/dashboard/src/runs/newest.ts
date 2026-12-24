import { listRuns } from "@hone/database/runs/list";
import type { RunCursor } from "@hone/database/runs/schema";
import type { HoneDatabase } from "@hone/database/client/schema";

import { RUNS_PER_PAGE } from "@/runs/limits";
import { splitRowsIntoPage } from "@/runs/paginate";
import type { RunPage } from "@/runs/schema";

export async function loadRunPage(
  database: HoneDatabase,
  before: RunCursor | undefined,
): Promise<RunPage> {
  const limit = RUNS_PER_PAGE + 1;
  const rows = await listRuns(database, before === undefined ? { limit } : { limit, before });

  return splitRowsIntoPage(rows);
}
