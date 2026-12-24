import type {
  JudgeAnswerErrorDetails,
  JudgeModelErrorDetails,
  JudgmentUsage,
} from "@hone/loop/judge/schema";

export class JudgeAnswerError extends Error {
  readonly scorerName: string;
  readonly runId: string;
  readonly usage: JudgmentUsage | null;

  constructor(details: JudgeAnswerErrorDetails) {
    super(
      `scorer "${details.scorerName}" could not judge run ${details.runId}: ${details.problem}`,
    );

    this.name = "JudgeAnswerError";
    this.scorerName = details.scorerName;
    this.runId = details.runId;
    this.usage = details.usage;
  }
}

export class JudgeModelError extends Error {
  readonly scorerName: string;
  readonly runId: string;
  readonly failureName: string;
  readonly statusCode: number | null;
  readonly isRetryable: boolean | null;

  constructor(details: JudgeModelErrorDetails) {
    super(
      `scorer "${details.scorerName}" could not judge run ${details.runId}: the model call failed with ${details.failureName}${describeStatus(details)}`,
    );

    this.name = "JudgeModelError";
    this.scorerName = details.scorerName;
    this.runId = details.runId;
    this.failureName = details.failureName;
    this.statusCode = details.statusCode;
    this.isRetryable = details.isRetryable;
  }
}

function describeStatus(details: JudgeModelErrorDetails): string {
  const status = details.statusCode === null ? "" : `, status ${details.statusCode}`;
  const retryable = details.isRetryable === null ? "" : `, retryable ${details.isRetryable}`;

  return `${status}${retryable}`;
}
