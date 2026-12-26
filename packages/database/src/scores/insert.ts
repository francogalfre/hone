import type { HoneDatabase } from "@hone/database/client/schema";
import type { ScoreInsert } from "@hone/database/scores/schema";
import { scores } from "@hone/database/scores/table";

export async function insertScore(database: HoneDatabase, score: ScoreInsert): Promise<boolean> {
  const inserted = await database
    .insert(scores)
    .values(score)
    .onConflictDoNothing()
    .returning({ runId: scores.runId });

  return inserted.length > 0;
}
