import { JUDGMENTS_IN_PARALLEL, summarizeOutcomes } from "@/lib/nightly";
import type { JudgmentOutcome, NightlyCandidate, NightlySummary } from "@/schemas/nightly";
import { judgeCandidateStep } from "@/workflows/judging";
import { listCandidatesStep } from "@/workflows/listing";

type Queue = { waiting: NightlyCandidate[]; outcomes: JudgmentOutcome[] };

export async function judgeNightlyRuns(scheduledAtIso: string): Promise<NightlySummary> {
  "use workflow";

  const listing = await listCandidatesStep(scheduledAtIso);
  const queue: Queue = { waiting: [...listing.candidates], outcomes: [] };

  await Promise.all(Array.from({ length: JUDGMENTS_IN_PARALLEL }, () => drainQueue(queue)));

  return summarizeOutcomes({ listing, outcomes: queue.outcomes });
}

async function drainQueue(queue: Queue): Promise<void> {
  const candidate = queue.waiting.shift();

  if (candidate === undefined) {
    return;
  }

  queue.outcomes.push(await judgeOrGiveUp(candidate));

  await drainQueue(queue);
}

async function judgeOrGiveUp(candidate: NightlyCandidate): Promise<JudgmentOutcome> {
  try {
    return await judgeCandidateStep(candidate);
  } catch {
    return "failed";
  }
}
