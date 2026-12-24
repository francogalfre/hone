import type { RunCursor } from "@hone/database/runs/schema";

import { CURSOR_SEPARATOR } from "@/runs/limits";
import { cursorTextSchema } from "@/runs/schema";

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
