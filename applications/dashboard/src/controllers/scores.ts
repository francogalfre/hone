import type { ScoreEntry } from "@/schemas/scores";
import { listScoreRows } from "@/services/database";
import { loadDefaultScorers } from "@/services/scorers";
import { buildScoreEntries } from "@/utils/scores";

export async function loadScoreEntries(runId: string): Promise<ScoreEntry[]> {
  const [scorers, rows] = await Promise.all([loadDefaultScorers(), listScoreRows(runId)]);

  return buildScoreEntries(
    scorers.map((scorer) => scorer.name),
    rows,
  );
}
