import { AlwaysOnSampler, BasicTracerProvider } from "@opentelemetry/sdk-trace-base";

import type { Tracer } from "@opentelemetry/api";

import { TRACER_NAME } from "@hone/sdk/register/limits";
import { createRunCollector } from "@hone/sdk/register/processor";
import type { HandOverFunction } from "@hone/sdk/register/schema";

export function createPrivateTracer(handOver: HandOverFunction): Tracer {
  const provider = new BasicTracerProvider({
    sampler: new AlwaysOnSampler(),
    spanProcessors: [createRunCollector(handOver)],
  });

  return provider.getTracer(TRACER_NAME);
}
