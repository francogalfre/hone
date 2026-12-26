import { createJudgingCollaborators } from "@/controllers/collaborators";
import { judgeCandidate } from "@/controllers/judging";
import type { JudgmentOutcome, NightlyCandidate } from "@/schemas/nightly";

const MAXIMUM_STEP_RETRIES = 2;

export async function judgeCandidateStep(candidate: NightlyCandidate): Promise<JudgmentOutcome> {
  "use step";

  return judgeCandidate(candidate, createJudgingCollaborators());
}

judgeCandidateStep.maxRetries = MAXIMUM_STEP_RETRIES;
