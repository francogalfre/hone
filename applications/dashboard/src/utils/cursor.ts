import type { RunCursor, RunRow } from "@hone/database/runs/schema";

import { cursorTextSchema } from "@/schemas/runs";
import type { RunPage } from "@/schemas/runs";

export const RUNS_PER_PAGE = 25;

const CURSOR_SEPARATOR = ".";

export function encodeCursor(cursor: RunCursor): string {
  return `${cursor.startedAt.getTime()}${CURSOR_SEPARATOR}${cursor.id}`;
}

export function parseCursor(text: string | string[] | undefined): RunCursor | undefined {
  const parsed = cursorTextSchema.safeParse(text);

  if (!parsed.success) {
    return undefined;
  }

  const separatorIndex = parsed.data.indexOf(CURSOR_SEPARATOR);
  const milliseconds = Number(parsed.data.slice(0, separatorIndex));

  return {
    startedAt: new Date(milliseconds),
    id: parsed.data.slice(separatorIndex + CURSOR_SEPARATOR.length),
  };
}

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
