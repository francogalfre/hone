import { describe, expect, test } from "bun:test";

import { ROOT_CONTEXT, TraceFlags, trace } from "@opentelemetry/api";

import { createRecordingTracer } from "@hone/sdk/tests/helpers/spans";

const USER_TRACE_ID = "0af7651916cd43dd8448eb211c80319c";
const USER_SPAN_ID = "b7ad6b7169203331";

describe("createRunCollector", () => {
  test("hands over every span of a run once, when its root ends", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const root = tracer.startSpan("root");
    const rootContext = trace.setSpan(ROOT_CONTEXT, root);
    const child = tracer.startSpan("child", {}, rootContext);
    const grandchild = tracer.startSpan("grandchild", {}, trace.setSpan(rootContext, child));

    grandchild.end();
    child.end();

    expect(handedOver).toHaveLength(0);

    root.end();

    expect(handedOver).toHaveLength(1);
    expect(handedOver[0]?.map((span) => span.name)).toEqual(["grandchild", "child", "root"]);
  });

  test("treats a span whose parent belongs to the user's own tracing as a root", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const userParent = trace.setSpanContext(ROOT_CONTEXT, {
      traceId: USER_TRACE_ID,
      spanId: USER_SPAN_ID,
      traceFlags: TraceFlags.SAMPLED,
      isRemote: true,
    });
    const root = tracer.startSpan("agent", {}, userParent);

    tracer.startSpan("step", {}, trace.setSpan(userParent, root)).end();
    root.end();

    expect(handedOver).toHaveLength(1);
    expect(handedOver[0]?.map((span) => span.name)).toEqual(["step", "agent"]);
  });

  test("gives two runs in the same trace two hand overs", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const userParent = trace.setSpanContext(ROOT_CONTEXT, {
      traceId: USER_TRACE_ID,
      spanId: USER_SPAN_ID,
      traceFlags: TraceFlags.SAMPLED,
    });
    const first = tracer.startSpan("first", {}, userParent);
    const second = tracer.startSpan("second", {}, userParent);

    first.end();
    second.end();

    expect(handedOver.map((spans) => spans.map((span) => span.name))).toEqual([
      ["first"],
      ["second"],
    ]);
  });

  test("keeps an agent nested inside a tool in the outer run", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const outer = tracer.startSpan("outer agent");
    const tool = tracer.startSpan("tool", {}, trace.setSpan(ROOT_CONTEXT, outer));
    const inner = tracer.startSpan("inner agent", {}, trace.setSpan(ROOT_CONTEXT, tool));

    inner.end();
    tool.end();
    outer.end();

    expect(handedOver).toHaveLength(1);
    expect(handedOver[0]).toHaveLength(3);
  });

  test("drops the oldest run when more than 100 are open", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const roots = Array.from({ length: 101 }, (_unused, index) => tracer.startSpan(`run ${index}`));

    roots[0]?.end();

    expect(handedOver).toHaveLength(0);

    roots[1]?.end();
    roots[100]?.end();

    expect(handedOver.map((spans) => spans[0]?.name)).toEqual(["run 1", "run 100"]);
  });

  test("ignores a span that ends after its run was handed over", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const root = tracer.startSpan("root");
    const late = tracer.startSpan("late", {}, trace.setSpan(ROOT_CONTEXT, root));

    root.end();
    late.end();

    expect(handedOver).toHaveLength(1);
    expect(handedOver[0]).toHaveLength(1);
  });
});
