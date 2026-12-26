import type { ReactNode } from "react";

import type { Outcome } from "@hone/sdk/trace/schema";

import { formatOutcome } from "@/utils/format";

type OutcomeLabelProperties = {
  outcome: Outcome;
};

export function OutcomeLabel(properties: OutcomeLabelProperties): ReactNode {
  const colorClassName = properties.outcome === "failed" ? "text-fail" : "text-muted";

  return (
    <span className={`text-sm font-medium ${colorClassName}`}>
      {formatOutcome(properties.outcome)}
    </span>
  );
}
