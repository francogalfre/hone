import type { ReactNode } from "react";

type FailureProperties = {
  reason: string | null;
};

const NO_REASON_LABEL = "No reason was recorded.";

export function Failure(properties: FailureProperties): ReactNode {
  return (
    <p className="text-sm text-muted wrap-anywhere">
      <span className="font-medium text-fail">Failed</span>: {properties.reason ?? NO_REASON_LABEL}
    </p>
  );
}
