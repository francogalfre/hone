import type { ReactNode } from "react";

export function TraceMissing(): ReactNode {
  return (
    <p role="status" className="rounded-lg border border-line px-4 py-3 text-sm text-ink">
      The full trace of this run is no longer in storage, so only the summary is available.
    </p>
  );
}
