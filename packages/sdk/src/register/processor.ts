import type { ReadableSpan, SpanProcessor } from "@opentelemetry/sdk-trace-base";

import { MAXIMUM_OPEN_RUNS } from "@hone/sdk/register/limits";
import type { CollectorState, HandOverFunction } from "@hone/sdk/register/schema";

export function createRunCollector(handOver: HandOverFunction): SpanProcessor {
  const state: CollectorState = { rootOfSpan: new Map(), openRuns: new Map() };

  return {
    onStart: (span) => startSpan(state, span),
    onEnd: (span) => endSpan(state, span, handOver),
    forceFlush: () => Promise.resolve(),
    shutdown: () => Promise.resolve(),
  };
}

function startSpan(state: CollectorState, span: ReadableSpan): void {
  const spanId = span.spanContext().spanId;
  const parentSpanId = span.parentSpanContext?.spanId ?? "";
  const rootId = state.rootOfSpan.get(parentSpanId) ?? spanId;

  state.rootOfSpan.set(spanId, rootId);

  if (rootId === spanId) openRun(state, spanId);
}

function openRun(state: CollectorState, rootId: string): void {
  if (state.openRuns.size >= MAXIMUM_OPEN_RUNS) {
    const [oldestRootId] = state.openRuns.keys();

    if (oldestRootId !== undefined) forgetRun(state, oldestRootId);
  }

  state.openRuns.set(rootId, []);
}

function forgetRun(state: CollectorState, rootId: string): void {
  state.openRuns.delete(rootId);

  for (const [spanId, spanRootId] of state.rootOfSpan) {
    if (spanRootId === rootId) state.rootOfSpan.delete(spanId);
  }
}

function endSpan(state: CollectorState, span: ReadableSpan, handOver: HandOverFunction): void {
  const spanId = span.spanContext().spanId;
  const rootId = state.rootOfSpan.get(spanId);
  const spans = rootId === undefined ? undefined : state.openRuns.get(rootId);

  if (rootId === undefined || spans === undefined) return;

  spans.push(span);

  if (rootId !== spanId) return;

  forgetRun(state, rootId);
  handOver(spans);
}
