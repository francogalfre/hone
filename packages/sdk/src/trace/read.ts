import type { Span, SpanBatch } from "@hone/sdk/wire/schema";
import { readIntegerAttribute, readStringAttribute } from "@hone/sdk/trace/attributes";
import { readFailureReason, readOutcome } from "@hone/sdk/trace/failure";
import {
  AGENT_NAME_KEY,
  CONVERSATION_ID_KEY,
  DEFAULT_AGENT_NAME,
  INPUT_MESSAGES_KEY,
  INPUT_TOKENS_KEY,
  OUTPUT_MESSAGES_KEY,
  OUTPUT_TOKENS_KEY,
} from "@hone/sdk/trace/keys";
import { readInstructions, readMessages } from "@hone/sdk/trace/messages";
import type { RecordedRun } from "@hone/sdk/trace/schema";
import { collectDescendants, findRootSpan, flattenSpans } from "@hone/sdk/trace/spans";
import { readSteps } from "@hone/sdk/trace/steps";
import { convertNanosecondsToDate } from "@hone/sdk/trace/time";

export function readRun(batch: SpanBatch): RecordedRun | undefined {
  const spans = flattenSpans(batch);
  const root = findRootSpan(spans);

  if (root === undefined) return undefined;

  return buildRun(root, collectDescendants(root, spans));
}

function buildRun(root: Span, descendants: Span[]): RecordedRun {
  return {
    id: `${root.traceId}-${root.spanId}`,
    agent: readStringAttribute(root, AGENT_NAME_KEY) ?? DEFAULT_AGENT_NAME,
    conversationId: readStringAttribute(root, CONVERSATION_ID_KEY) ?? null,
    startedAt: convertNanosecondsToDate(root.startTimeUnixNano),
    endedAt: convertNanosecondsToDate(root.endTimeUnixNano),
    outcome: readOutcome(root),
    failureReason: readFailureReason(root),
    inputTokens: readIntegerAttribute(root, INPUT_TOKENS_KEY),
    outputTokens: readIntegerAttribute(root, OUTPUT_TOKENS_KEY),
    instructions: readInstructions(root),
    messages: [
      ...readMessages(root, INPUT_MESSAGES_KEY),
      ...readMessages(root, OUTPUT_MESSAGES_KEY),
    ],
    steps: readSteps(descendants),
  };
}
