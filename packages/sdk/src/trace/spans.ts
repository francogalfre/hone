import type { Span, SpanBatch } from "@hone/sdk/wire/schema";
import { readOperation } from "@hone/sdk/trace/attributes";
import { AGENT_OPERATION } from "@hone/sdk/trace/keys";
import { compareNanoseconds } from "@hone/sdk/trace/time";

export function flattenSpans(batch: SpanBatch): Span[] {
  return batch.resourceSpans.flatMap((resource) =>
    resource.scopeSpans.flatMap((scope) => scope.spans),
  );
}

export function sortByTime(spans: Span[]): Span[] {
  return spans.toSorted(
    (first, second) =>
      compareNanoseconds(first.startTimeUnixNano, second.startTimeUnixNano) ||
      compareNanoseconds(first.endTimeUnixNano, second.endTimeUnixNano),
  );
}

export function findRootSpan(spans: Span[]): Span | undefined {
  const knownSpanIds = new Set(spans.map((span) => span.spanId));
  const roots = spans.filter(
    (span) => readOperation(span) === AGENT_OPERATION && !knownSpanIds.has(span.parentSpanId ?? ""),
  );

  return sortByTime(roots)[0];
}

export function collectDescendants(root: Span, spans: Span[]): Span[] {
  const childrenByParent = groupByParent(spans);
  const visitedSpanIds = new Set([root.spanId]);
  const descendants: Span[] = [];
  const pending = [root];

  for (let span = pending.pop(); span !== undefined; span = pending.pop()) {
    const children = (childrenByParent.get(span.spanId) ?? []).filter(
      (child) => !visitedSpanIds.has(child.spanId),
    );

    for (const child of children) {
      visitedSpanIds.add(child.spanId);
      descendants.push(child);
      pending.push(child);
    }
  }

  return descendants;
}

function groupByParent(spans: Span[]): Map<string, Span[]> {
  const childrenByParent = new Map<string, Span[]>();

  for (const span of spans) {
    const parentSpanId = span.parentSpanId ?? "";
    const siblings = childrenByParent.get(parentSpanId);

    if (siblings === undefined) childrenByParent.set(parentSpanId, [span]);
    else siblings.push(span);
  }

  return childrenByParent;
}
