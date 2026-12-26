import { asc, desc, eq } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { ScoreRow } from "@hone/database/scores/schema";
import { scores } from "@hone/database/scores/table";

export function listScoresOfRun(database: HoneDatabase, runId: string): Promise<ScoreRow[]> {
  return database
    .select()
    .from(scores)
    .where(eq(scores.runId, runId))
    .orderBy(asc(scores.scorerName), desc(scores.judgedAt));
}
