import type { Span, SpanBatch } from "@hone/sdk/wire/schema";
import { readOperation } from "@hone/sdk/trace/attributes";
import {
  INPUT_MESSAGES_KEY,
  MODEL_OPERATION,
  SYSTEM_INSTRUCTIONS_KEY,
  TOOL_DEFINITIONS_KEY,
} from "@hone/sdk/trace/keys";
import { flattenSpans, sortByTime } from "@hone/sdk/trace/spans";
import { mapSpans } from "@hone/sdk/wire/map";

const REPEATED_ON_EVERY_MODEL_SPAN = [INPUT_MESSAGES_KEY, SYSTEM_INSTRUCTIONS_KEY];

export function compactBatch(batch: SpanBatch): SpanBatch {
  const firstModelSpanId = findFirstModelSpanId(batch);

  return mapSpans(batch, (span) => compactSpan(span, firstModelSpanId));
}

function findFirstModelSpanId(batch: SpanBatch): string | undefined {
  const modelSpans = flattenSpans(batch).filter((span) => readOperation(span) === MODEL_OPERATION);

  return sortByTime(modelSpans)[0]?.spanId;
}

function compactSpan(span: Span, firstModelSpanId: string | undefined): Span {
  if (readOperation(span) !== MODEL_OPERATION) return span;

  const removedKeys =
    span.spanId === firstModelSpanId
      ? REPEATED_ON_EVERY_MODEL_SPAN
      : [...REPEATED_ON_EVERY_MODEL_SPAN, TOOL_DEFINITIONS_KEY];

  return {
    ...span,
    attributes: span.attributes.filter((attribute) => !removedKeys.includes(attribute.key)),
  };
}
