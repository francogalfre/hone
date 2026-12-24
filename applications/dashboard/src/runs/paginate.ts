import type { RunRow } from "@hone/database/runs/schema";

import { encodeCursor } from "@/runs/cursor";
import { RUNS_PER_PAGE } from "@/runs/limits";
import type { RunPage } from "@/runs/schema";

export function splitRowsIntoPage(rows: RunRow[]): RunPage {
  const shownRows = rows.slice(0, RUNS_PER_PAGE);
  const lastShownRow = shownRows.at(-1);
  const hasOlderRuns = rows.length > RUNS_PER_PAGE;

  if (!hasOlderRuns || lastShownRow === undefined) {
    return { rows: shownRows, olderCursor: undefined };
  }

  const olderCursor = encodeCursor({ startedAt: lastShownRow.startedAt, id: lastShownRow.id });

  return { rows: shownRows, olderCursor };
}
