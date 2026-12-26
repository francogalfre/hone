import type { RecordedStep } from "@hone/sdk/trace/schema";

import type { HoneDatabase } from "@hone/database/client/schema";
import type { InsertRunRequest, StepInsert } from "@hone/database/runs/schema";
import { runs, steps } from "@hone/database/runs/table";

function toStepInsert(runId: string, position: number, step: RecordedStep): StepInsert {
  const isModelStep = step.kind === "model";

  return {
    runId,
    position,
    stepId: step.id,
    kind: step.kind,
    name: step.name,
    startedAt: step.startedAt,
    endedAt: step.endedAt,
    outcome: step.outcome,
    inputTokens: isModelStep ? step.inputTokens : null,
    outputTokens: isModelStep ? step.outputTokens : null,
  };
}

export async function insertRun(database: HoneDatabase, request: InsertRunRequest): Promise<void> {
  const { run, tracePathname } = request;

  await database.transaction(async (transaction) => {
    const insertedRuns = await transaction
      .insert(runs)
      .values({
        id: run.id,
        agent: run.agent,
        conversationId: run.conversationId,
        startedAt: run.startedAt,
        endedAt: run.endedAt,
        outcome: run.outcome,
        inputTokens: run.inputTokens,
        outputTokens: run.outputTokens,
        tracePathname,
      })
      .onConflictDoNothing()
      .returning({ id: runs.id });

    const isRunNew = insertedRuns.length > 0;
    const isStepListEmpty = run.steps.length === 0;

    if (!isRunNew || isStepListEmpty) {
      return;
    }

    const stepInserts = run.steps.map((step, position) => toStepInsert(run.id, position, step));

    await transaction.insert(steps).values(stepInserts);
  });
}
