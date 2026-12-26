import { JudgeAnswerError, JudgeModelError } from "@hone/loop/judge/error";
import { isRunSampled } from "@hone/loop/judge/sample";
import type { Scorer } from "@hone/loop/judge/schema";

import {
  MAXIMUM_JUDGMENTS_PER_NIGHT,
  MAXIMUM_RUNS_SCANNED_PER_SCORER,
  computeWindowStart,
  interleaveCandidates,
  limitCandidates,
} from "@/lib/nightly";
import type {
  CandidateListing,
  JudgeRequest,
  JudgingCollaborators,
  JudgmentOutcome,
  ListCandidatesRequest,
  ListingCollaborators,
  NightlyCandidate,
} from "@/schemas/nightly";
import { buildScoreInsert } from "@/utils/scores";

const CAP_REACHED_EVENT = "nightly.cap_reached";
const JUDGMENT_FAILED_EVENT = "nightly.judgment_failed";
const TRACE_MISSING_EVENT = "nightly.trace_missing";
const SCORER_MISSING_EVENT = "nightly.scorer_missing";

type ListScorerRequest = {
  scorer: Scorer;
  startedSince: Date;
  collaborators: ListingCollaborators;
};

type FailureRequest = {
  error: unknown;
  candidate: NightlyCandidate;
  collaborators: JudgingCollaborators;
};

export async function listCandidates(
  request: ListCandidatesRequest,
  collaborators: ListingCollaborators,
): Promise<CandidateListing> {
  const scorers = await collaborators.loadScorers();
  const startedSince = computeWindowStart(request.scheduledAtIso);
  const lists = await Promise.all(
    scorers.map((scorer) => listCandidatesOfScorer({ scorer, startedSince, collaborators })),
  );
  const listing = limitCandidates(interleaveCandidates(lists));

  if (listing.eligibleCount > listing.candidates.length) {
    collaborators.logEvent({
      name: CAP_REACHED_EVENT,
      fields: {
        eligibleCount: listing.eligibleCount,
        maximumJudgments: MAXIMUM_JUDGMENTS_PER_NIGHT,
      },
    });
  }

  return listing;
}

async function listCandidatesOfScorer(request: ListScorerRequest): Promise<NightlyCandidate[]> {
  const { scorer } = request;
  const runIds = await request.collaborators.findRunIdsToJudge({
    scorerName: scorer.name,
    scorerVersion: scorer.version,
    startedSince: request.startedSince,
    limit: MAXIMUM_RUNS_SCANNED_PER_SCORER,
  });

  return runIds
    .filter((runId) =>
      isRunSampled({ runId, scorerName: scorer.name, sampleRate: scorer.sampleRate }),
    )
    .map((runId) => ({ runId, scorerName: scorer.name }));
}

export async function judgeCandidate(
  candidate: NightlyCandidate,
  collaborators: JudgingCollaborators,
): Promise<JudgmentOutcome> {
  const scorers = await collaborators.loadScorers();
  const scorer = scorers.find((known) => known.name === candidate.scorerName);

  if (scorer === undefined) {
    collaborators.logEvent({ name: SCORER_MISSING_EVENT, fields: { ...candidate } });

    return "scorer-missing";
  }

  const key = { runId: candidate.runId, scorerName: scorer.name, scorerVersion: scorer.version };

  if (await collaborators.hasScore(key)) {
    return "already-judged";
  }

  const run = await collaborators.loadRun(candidate.runId);

  if (run === undefined) {
    collaborators.logEvent({ name: TRACE_MISSING_EVENT, fields: { ...candidate } });

    return "trace-missing";
  }

  return judgeAndSave({ run, scorer }, candidate, collaborators);
}

async function judgeAndSave(
  request: JudgeRequest,
  candidate: NightlyCandidate,
  collaborators: JudgingCollaborators,
): Promise<JudgmentOutcome> {
  try {
    const judgment = await collaborators.judge(request);
    const score = buildScoreInsert({
      runId: request.run.id,
      scorerVersion: request.scorer.version,
      judgment,
    });

    await collaborators.saveScore(score);

    return "judged";
  } catch (error) {
    return recordFailure({ error, candidate, collaborators });
  }
}

function recordFailure(request: FailureRequest): JudgmentOutcome {
  const { error, candidate, collaborators } = request;
  const isJudgeError = error instanceof JudgeAnswerError || error instanceof JudgeModelError;

  if (!isJudgeError) {
    throw error;
  }

  const willRetry = error instanceof JudgeModelError && error.isRetryable !== false;

  collaborators.logEvent({
    name: JUDGMENT_FAILED_EVENT,
    fields: { ...candidate, errorName: error.name, willRetry },
  });

  if (willRetry) {
    throw error;
  }

  return "failed";
}
