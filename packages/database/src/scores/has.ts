import { and, eq } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { ScoreKey } from "@hone/database/scores/schema";
import { scores } from "@hone/database/scores/table";

export async function hasScore(database: HoneDatabase, key: ScoreKey): Promise<boolean> {
  const [row] = await database
    .select({ runId: scores.runId })
    .from(scores)
    .where(
      and(
        eq(scores.runId, key.runId),
        eq(scores.scorerName, key.scorerName),
        eq(scores.scorerVersion, key.scorerVersion),
      ),
    )
    .limit(1);

  return row !== undefined;
}
