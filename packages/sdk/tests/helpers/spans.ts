import { AlwaysOnSampler, BasicTracerProvider } from "@opentelemetry/sdk-trace-base";

import { createRunCollector } from "@hone/sdk/register/processor";
import type { RecordingTracer } from "@hone/sdk/tests/helpers/schema";

export function createRecordingTracer(): RecordingTracer {
  const handedOver: RecordingTracer["handedOver"] = [];
  const provider = new BasicTracerProvider({
    sampler: new AlwaysOnSampler(),
    spanProcessors: [createRunCollector((spans) => void handedOver.push(spans))],
  });

  return { tracer: provider.getTracer("test"), handedOver };
}
