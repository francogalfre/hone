import { judgeRun } from "@hone/loop/judge/judge";

import { openRun } from "@/controllers/runs";
import { readEnvironment, readJudgeModel } from "@/lib/environment";
import type {
  JudgeRequest,
  JudgingCollaborators,
  ListingCollaborators,
  NightlyEvent,
} from "@/schemas/nightly";
import { createBlobStorage } from "@/services/blob";
import { findRunIdsToJudge, findRunRow, hasScoreRow, saveScoreRow } from "@/services/database";
import { loadDefaultScorers } from "@/services/scorers";

function writeEventToStandardError(event: NightlyEvent): void {
  process.stderr.write(`${JSON.stringify({ name: event.name, ...event.fields })}\n`);
}

export function createListingCollaborators(): ListingCollaborators {
  return {
    loadScorers: loadDefaultScorers,
    findRunIdsToJudge,
    logEvent: writeEventToStandardError,
  };
}

export function createJudgingCollaborators(): JudgingCollaborators {
  const storage = createBlobStorage(readEnvironment(process.env).blobReadWriteToken);
  const model = readJudgeModel(process.env);

  return {
    loadScorers: loadDefaultScorers,
    hasScore: hasScoreRow,
    loadRun: async (runId) => {
      const opened = await openRun({
        id: runId,
        findRow: findRunRow,
        loadTrace: storage.loadTrace,
      });

      return opened?.run;
    },
    judge: (request: JudgeRequest) => judgeRun({ ...request, model }),
    saveScore: saveScoreRow,
    logEvent: writeEventToStandardError,
  };
}
