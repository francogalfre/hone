import type { ReactNode } from "react";

import type { ToolStep as RecordedToolStep } from "@hone/sdk/trace/schema";

import { Failure } from "@/runs/failure";
import { formatDuration } from "@/runs/format";
import { prettifyJson } from "@/runs/prettify";
import { StepHeader } from "@/runs/stepheader";
import { TextBlock } from "@/runs/text";

type ToolStepProperties = {
  position: number;
  step: RecordedToolStep;
};

const NO_RESPONSE_LABEL = "No result was recorded.";

export function ToolStepView(properties: ToolStepProperties): ReactNode {
  const { step } = properties;
  const durationInMilliseconds = step.endedAt.getTime() - step.startedAt.getTime();

  return (
    <div className="flex flex-col gap-3">
      <StepHeader
        position={properties.position}
        name={step.name}
        kindLabel="Tool"
        measures={formatDuration(durationInMilliseconds)}
      />

      <TextBlock label="Arguments" text={prettifyJson(step.arguments)} />

      {step.response === null ? (
        <p className="text-sm text-gray">{NO_RESPONSE_LABEL}</p>
      ) : (
        <TextBlock label="Result" text={prettifyJson(step.response)} />
      )}

      {step.outcome === "failed" ? <Failure reason={step.failureReason} /> : null}
    </div>
  );
}
