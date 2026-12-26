import { and, desc, eq, gte, notExists } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { FindRunsToJudgeRequest } from "@hone/database/scores/schema";
import { runs } from "@hone/database/runs/table";
import { scores } from "@hone/database/scores/table";

export async function findRunsToJudge(
  database: HoneDatabase,
  request: FindRunsToJudgeRequest,
): Promise<string[]> {
  const hasScoreForVersion = database
    .select({ one: scores.runId })
    .from(scores)
    .where(
      and(
        eq(scores.runId, runs.id),
        eq(scores.scorerName, request.scorerName),
        eq(scores.scorerVersion, request.scorerVersion),
      ),
    );

  const rows = await database
    .select({ id: runs.id })
    .from(runs)
    .where(and(gte(runs.startedAt, request.startedSince), notExists(hasScoreForVersion)))
    .orderBy(desc(runs.startedAt), desc(runs.id))
    .limit(request.limit);

  return rows.map((row) => row.id);
}
