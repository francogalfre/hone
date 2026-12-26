import type { ReactNode } from "react";

type AlertProperties = {
  message: string;
};

export function Alert(properties: AlertProperties): ReactNode {
  return (
    <p role="alert" className="rounded-lg border border-line px-4 py-3 text-sm text-ink">
      {properties.message}
    </p>
  );
}
