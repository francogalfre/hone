import type { ReactNode } from "react";

import type { RecordedStep } from "@hone/sdk/trace/schema";

import { ModelStepView } from "@/runs/modelstep";
import { ToolStepView } from "@/runs/toolstep";

type StepsProperties = {
  steps: RecordedStep[];
};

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
