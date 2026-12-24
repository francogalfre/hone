import type { Span } from "@hone/sdk/wire/schema";
import {
  readIntegerAttribute,
  readOperation,
  readStringAttribute,
} from "@hone/sdk/trace/attributes";
import { readFailureReason, readOutcome } from "@hone/sdk/trace/failure";
import {
  INPUT_TOKENS_KEY,
  MODEL_OPERATION,
  OUTPUT_TOKENS_KEY,
  REQUEST_MODEL_KEY,
  TOOL_ARGUMENTS_KEY,
  TOOL_NAME_KEY,
  TOOL_OPERATION,
  TOOL_RESULT_KEY,
} from "@hone/sdk/trace/keys";
import { readAnswer } from "@hone/sdk/trace/messages";
import type { ModelStep, RecordedStep, ToolStep } from "@hone/sdk/trace/schema";
import { convertNanosecondsToDate } from "@hone/sdk/trace/time";
import { sortByTime } from "@hone/sdk/trace/spans";

export function readSteps(spans: Span[]): RecordedStep[] {
  return sortByTime(spans).flatMap((span) => {
    const step = readStep(span);

    return step === undefined ? [] : [step];
  });
}

function readStep(span: Span): RecordedStep | undefined {
  const operation = readOperation(span);

  if (operation === MODEL_OPERATION) return readModelStep(span);
  if (operation === TOOL_OPERATION) return readToolStep(span);

  return undefined;
}

function readModelStep(span: Span): ModelStep {
  return {
    kind: "model",
    id: span.spanId,
    name: readStringAttribute(span, REQUEST_MODEL_KEY) ?? span.name,
    startedAt: convertNanosecondsToDate(span.startTimeUnixNano),
    endedAt: convertNanosecondsToDate(span.endTimeUnixNano),
    outcome: readOutcome(span),
    failureReason: readFailureReason(span),
    inputTokens: readIntegerAttribute(span, INPUT_TOKENS_KEY),
    outputTokens: readIntegerAttribute(span, OUTPUT_TOKENS_KEY),
    answer: readAnswer(span),
  };
}

function readToolStep(span: Span): ToolStep {
  return {
    kind: "tool",
    id: span.spanId,
    name: readStringAttribute(span, TOOL_NAME_KEY) ?? span.name,
    startedAt: convertNanosecondsToDate(span.startTimeUnixNano),
    endedAt: convertNanosecondsToDate(span.endTimeUnixNano),
    outcome: readOutcome(span),
    failureReason: readFailureReason(span),
    arguments: readStringAttribute(span, TOOL_ARGUMENTS_KEY) ?? "",
    response: readStringAttribute(span, TOOL_RESULT_KEY) ?? null,
  };
}
