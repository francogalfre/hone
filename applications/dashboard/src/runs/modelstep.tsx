import type { ReactNode } from "react";

import type { ModelStep as RecordedModelStep } from "@hone/sdk/trace/schema";

import { Failure } from "@/runs/failure";
import { formatDuration, formatTokens } from "@/runs/format";
import { StepHeader } from "@/runs/stepheader";
import { TextBlock } from "@/runs/text";

type ModelStepProperties = {
  position: number;
  step: RecordedModelStep;
};

export function ModelStepView(properties: ModelStepProperties): ReactNode {
  const { step } = properties;
  const durationInMilliseconds = step.endedAt.getTime() - step.startedAt.getTime();
  const measures = `${formatTokens(step.inputTokens)} in, ${formatTokens(step.outputTokens)} out, ${formatDuration(durationInMilliseconds)}`;

  return (
    <div className="flex flex-col gap-3">
      <StepHeader
        position={properties.position}
        name={step.name}
        kindLabel="Model"
        measures={measures}
      />

      {step.answer.length === 0 ? null : <TextBlock label="Answer" text={step.answer} />}

      {step.outcome === "failed" ? <Failure reason={step.failureReason} /> : null}
    </div>
  );
}
