import Link from "next/link";
import type { ReactNode } from "react";

import type { RunRow } from "@hone/database/runs/schema";

import { formatDuration, formatStartTime, formatTokens } from "@/runs/format";
import { RUNS_PATH } from "@/runs/limits";
import { OutcomeLabel } from "@/runs/outcome";

type RunItemProperties = {
  row: RunRow;
};

export function RunItem(properties: RunItemProperties): ReactNode {
  const { row } = properties;
  const durationInMilliseconds = row.endedAt.getTime() - row.startedAt.getTime();

  return (
    <li className="border-t border-line first:border-t-0">
      <Link
        href={`${RUNS_PATH}/${row.id}`}
        className="flex flex-col gap-1 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span className="flex items-baseline justify-between gap-4">
          <span className="min-w-0 font-medium wrap-anywhere">{row.agent}</span>
          <OutcomeLabel outcome={row.outcome} />
        </span>

        <span className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm text-muted">
          <time dateTime={row.startedAt.toISOString()}>{formatStartTime(row.startedAt)}</time>
          <span>{formatDuration(durationInMilliseconds)}</span>
          <span>
            {formatTokens(row.inputTokens)} in, {formatTokens(row.outputTokens)} out
          </span>
        </span>
      </Link>
    </li>
  );
}
