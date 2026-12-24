import { APICallError, generateText, NoObjectGeneratedError, Output, RetryError } from "ai";
import type { LanguageModelUsage } from "ai";

import { JudgeAnswerError, JudgeModelError } from "@hone/loop/judge/error";
import { JUDGE_MAXIMUM_OUTPUT_TOKENS, JUDGE_MAXIMUM_RETRIES } from "@hone/loop/judge/limits";
import { buildSystemPrompt } from "@hone/loop/judge/prompt/system";
import { renderRun } from "@hone/loop/judge/prompt/serialize";
import { judgeAnswerSchema } from "@hone/loop/judge/schema";
import type { JudgeRunRequest, Judgment, JudgmentUsage, ModelReply } from "@hone/loop/judge/schema";

const UNKNOWN_LABEL_PROBLEM = "the model chose a label that the scorer does not define";
const UNKNOWN_FAILURE_NAME = "UnknownFailure";
const UNKNOWN_FINISH_REASON = "unknown";
const UNPARSABLE_ANSWER_PROBLEM = "the answer did not match the answer schema";

export async function judgeRun(request: JudgeRunRequest): Promise<Judgment> {
  const reply = await askModel(request);
  const label = request.scorer.labels.find((candidate) => candidate.name === reply.answer.label);

  if (!label) {
    throw new JudgeAnswerError({
      scorerName: request.scorer.name,
      runId: request.run.id,
      problem: UNKNOWN_LABEL_PROBLEM,
      usage: reply.usage,
    });
  }

  return {
    scorerName: request.scorer.name,
    label: label.name,
    score: label.score,
    isPassing: label.score >= request.scorer.threshold,
    reason: reply.answer.reason,
    usage: reply.usage,
    modelId: reply.modelId,
  };
}

async function askModel(request: JudgeRunRequest): Promise<ModelReply> {
  const instructions = buildSystemPrompt(request.scorer);
  const prompt = renderRun(request.run);

  try {
    const response = await generateText({
      model: request.model,
      instructions,
      prompt,
      output: Output.object({ schema: judgeAnswerSchema }),
      maxRetries: JUDGE_MAXIMUM_RETRIES,
      maxOutputTokens: JUDGE_MAXIMUM_OUTPUT_TOKENS,
    });

    return {
      answer: response.output,
      usage: readUsage(response.totalUsage),
      modelId: response.response.modelId,
    };
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      throw new JudgeAnswerError({
        scorerName: request.scorer.name,
        runId: request.run.id,
        problem: `${UNPARSABLE_ANSWER_PROBLEM}, finish reason ${error.finishReason ?? UNKNOWN_FINISH_REASON}`,
        usage: error.usage ? readUsage(error.usage) : null,
      });
    }

    throw describeModelFailure(request, error instanceof Error ? error : null);
  }
}

function describeModelFailure(request: JudgeRunRequest, failure: Error | null): JudgeModelError {
  const lastFailure = RetryError.isInstance(failure) ? failure.lastError : failure;
  const lastError = lastFailure instanceof Error ? lastFailure : null;
  const apiCallError = findApiCallError(lastError);

  return new JudgeModelError({
    scorerName: request.scorer.name,
    runId: request.run.id,
    failureName: lastError ? lastError.name : UNKNOWN_FAILURE_NAME,
    statusCode: apiCallError?.statusCode ?? null,
    isRetryable: apiCallError ? apiCallError.isRetryable : null,
  });
}

function findApiCallError(error: Error | null): APICallError | null {
  if (APICallError.isInstance(error)) {
    return error;
  }

  if (error && APICallError.isInstance(error.cause)) {
    return error.cause;
  }

  return null;
}

function readUsage(usage: LanguageModelUsage): JudgmentUsage {
  return { inputTokens: usage.inputTokens ?? null, outputTokens: usage.outputTokens ?? null };
}
