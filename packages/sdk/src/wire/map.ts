import type { Span, SpanBatch } from "@hone/sdk/wire/schema";

export function mapSpans(batch: SpanBatch, transform: (span: Span) => Span): SpanBatch {
  return {
    resourceSpans: batch.resourceSpans.map((resource) => ({
      ...resource,
      scopeSpans: resource.scopeSpans.map((scope) => ({
        ...scope,
        spans: scope.spans.map(transform),
      })),
    })),
  };
}
