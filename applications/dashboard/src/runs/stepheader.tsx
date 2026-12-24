import type { ReactNode } from "react";

type StepHeaderProperties = {
  position: number;
  name: string;
  kindLabel: string;
  measures: string;
};

export function StepHeader(properties: StepHeaderProperties): ReactNode {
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
