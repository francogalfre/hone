import type { ReactNode } from "react";

import type { ModelStep, RecordedStep, ToolStep } from "@hone/sdk/trace/schema";

import { TextBlock } from "@/app/runs/[id]/components/text";
import { formatDuration, formatTokens, prettifyJson } from "@/utils/format";

type StepsProperties = {
  steps: RecordedStep[];
};

type ModelStepViewProperties = {
  position: number;
  step: ModelStep;
};

type ToolStepViewProperties = {
  position: number;
  step: ToolStep;
};

type StepHeaderProperties = {
  position: number;
  name: string;
  kindLabel: string;
  measures: string;
};

type FailureProperties = {
  reason: string | null;
};

const NO_REASON_LABEL = "No reason was recorded.";
const NO_RESPONSE_LABEL = "No result was recorded.";

export function Steps(properties: StepsProperties): ReactNode {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-medium tracking-tight">Steps</h2>

      <ol className="flex flex-col">
        {properties.steps.map((step, index) => (
          <li key={step.id} className="border-t border-line py-6 first:border-t-0 first:pt-0">
            {step.kind === "model" ? (
              <ModelStepView position={index + 1} step={step} />
            ) : (
              <ToolStepView position={index + 1} step={step} />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function ModelStepView(properties: ModelStepViewProperties): ReactNode {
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

function ToolStepView(properties: ToolStepViewProperties): ReactNode {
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

function StepHeader(properties: StepHeaderProperties): ReactNode {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 className="flex min-w-0 items-baseline gap-3">
        <span className="font-mono text-sm text-gray">{properties.position}</span>
        <span className="font-medium wrap-anywhere">{properties.name}</span>
        <span className="text-sm text-gray">{properties.kindLabel}</span>
      </h3>

      <p className="font-mono text-sm text-muted">{properties.measures}</p>
    </div>
  );
}

function Failure(properties: FailureProperties): ReactNode {
  return (
    <p className="text-sm text-muted wrap-anywhere">
      <span className="font-medium text-fail">Failed</span>: {properties.reason ?? NO_REASON_LABEL}
    </p>
  );
}
