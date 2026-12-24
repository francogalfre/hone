import type { ReactNode } from "react";

import type { RunRow } from "@hone/database/runs/schema";

import { formatDuration, formatStartTime, formatTokens } from "@/utils/format";
import { OutcomeLabel } from "@/components/outcome";

type SummaryProperties = {
  row: RunRow;
  failureReason: string | null;
};

const TERM_CLASS_NAME = "text-sm text-gray";
const DETAIL_CLASS_NAME = "font-mono text-sm text-ink wrap-anywhere";

export function Summary(properties: SummaryProperties): ReactNode {
  const { row } = properties;
  const durationInMilliseconds = row.endedAt.getTime() - row.startedAt.getTime();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-4xl font-medium tracking-tight wrap-anywhere">{row.agent}</h1>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        <div className="flex flex-col gap-1">
          <dt className={TERM_CLASS_NAME}>Outcome</dt>
          <dd>
            <OutcomeLabel outcome={row.outcome} />
          </dd>
        </div>

        <div className="flex flex-col gap-1">
          <dt className={TERM_CLASS_NAME}>Started</dt>
          <dd className={DETAIL_CLASS_NAME}>
            <time dateTime={row.startedAt.toISOString()}>{formatStartTime(row.startedAt)}</time>
          </dd>
        </div>

        <div className="flex flex-col gap-1">
          <dt className={TERM_CLASS_NAME}>Duration</dt>
          <dd className={DETAIL_CLASS_NAME}>{formatDuration(durationInMilliseconds)}</dd>
        </div>

        <div className="flex flex-col gap-1">
          <dt className={TERM_CLASS_NAME}>Tokens</dt>
          <dd className={DETAIL_CLASS_NAME}>
            {formatTokens(row.inputTokens)} in, {formatTokens(row.outputTokens)} out
          </dd>
        </div>
      </dl>

      {properties.failureReason === null ? null : (
        <p className="text-muted wrap-anywhere">
          <span className="font-medium text-fail">Failed</span>: {properties.failureReason}
        </p>
      )}

      <p className="font-mono text-xs text-gray wrap-anywhere">{row.id}</p>
    </section>
  );
}
