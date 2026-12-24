import { readOperation } from "@hone/sdk/trace/attributes";
import { mapSpans } from "@hone/sdk/wire/map";
import type { SpanBatch } from "@hone/sdk/wire/schema";

export function setStringAttribute(
  batch: SpanBatch,
  operation: string,
  key: string,
  text: string,
): SpanBatch {
  return mapSpans(batch, (span) => {
    if (readOperation(span) !== operation) return span;

    const otherAttributes = span.attributes.filter((attribute) => attribute.key !== key);

    return { ...span, attributes: [...otherAttributes, { key, value: { stringValue: text } }] };
  });
}

export function removeAttribute(batch: SpanBatch, operation: string, key: string): SpanBatch {
  return mapSpans(batch, (span) =>
    readOperation(span) === operation
      ? { ...span, attributes: span.attributes.filter((attribute) => attribute.key !== key) }
      : span,
  );
}
