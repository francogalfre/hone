import { eq } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { RunRow } from "@hone/database/runs/schema";
import { runs } from "@hone/database/runs/table";

export async function findRun(database: HoneDatabase, runId: string): Promise<RunRow | undefined> {
  const [row] = await database.select().from(runs).where(eq(runs.id, runId)).limit(1);

  return row;
}
