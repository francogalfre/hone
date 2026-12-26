import type {
  CandidateListing,
  NightlyCandidate,
  NightlySummary,
  SummarizeRequest,
} from "@/schemas/nightly";

const MILLISECONDS_PER_DAY = 86_400_000;
const LOOK_BACK_IN_DAYS = 3;

export const LOOK_BACK_IN_MILLISECONDS = LOOK_BACK_IN_DAYS * MILLISECONDS_PER_DAY;
export const MAXIMUM_JUDGMENTS_PER_NIGHT = 200;
export const MAXIMUM_RUNS_SCANNED_PER_SCORER = 5_000;
export const JUDGMENTS_IN_PARALLEL = 5;

export function computeWindowStart(scheduledAtIso: string): Date {
  return new Date(new Date(scheduledAtIso).getTime() - LOOK_BACK_IN_MILLISECONDS);
}

export function interleaveCandidates(lists: NightlyCandidate[][]): NightlyCandidate[] {
  const longestLength = Math.max(0, ...lists.map((list) => list.length));
  const interleaved: NightlyCandidate[] = [];

  for (let position = 0; position < longestLength; position += 1) {
    for (const list of lists) {
      const candidate = list[position];

      if (candidate !== undefined) {
        interleaved.push(candidate);
      }
    }
  }

  return interleaved;
}

export function limitCandidates(candidates: NightlyCandidate[]): CandidateListing {
  return {
    candidates: candidates.slice(0, MAXIMUM_JUDGMENTS_PER_NIGHT),
    eligibleCount: candidates.length,
  };
}

export function summarizeOutcomes(request: SummarizeRequest): NightlySummary {
  const { listing, outcomes } = request;
  const countOf = (...names: string[]): number =>
    outcomes.filter((outcome) => names.includes(outcome)).length;

  return {
    eligibleCount: listing.eligibleCount,
    candidateCount: listing.candidates.length,
    judgedCount: countOf("judged"),
    alreadyJudgedCount: countOf("already-judged"),
    skippedCount: countOf("trace-missing", "scorer-missing"),
    failedCount: countOf("failed"),
  };
}
