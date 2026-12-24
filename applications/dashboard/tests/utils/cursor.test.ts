import { describe, expect, test } from "bun:test";

import { encodeCursor, parseCursor, RUNS_PER_PAGE, splitRowsIntoPage } from "@/utils/cursor";
import { buildRow, buildRowId } from "@/../tests/support/rows";

function buildRows(count: number) {
  return Array.from({ length: count }, (_unused, position) => buildRow(position));
}

describe("cursor", () => {
  test("round trips a run position", () => {
    const row = buildRow(3);

    const cursor = parseCursor(encodeCursor({ startedAt: row.startedAt, id: row.id }));

    expect(cursor).toEqual({ startedAt: row.startedAt, id: row.id });
  });

  test("keeps the exact milliseconds", () => {
    const startedAt = new Date(Date.UTC(2026, 11, 24, 12, 0, 0, 123));

    const cursor = parseCursor(encodeCursor({ startedAt, id: buildRowId(1) }));

    expect(cursor?.startedAt.getTime()).toBe(startedAt.getTime());
  });

  test.each([
    ["undefined", undefined],
    ["an empty string", ""],
    ["plain text", "abc"],
    ["a number only", "1798130347670"],
    ["a missing id", "1798130347670."],
    ["an id that is not hex", `1798130347670.${"z".repeat(32)}-${"z".repeat(16)}`],
    ["an id shaped like a path", "1798130347670.../../etc/passwd"],
    ["a negative time", `-5.${buildRowId(1)}`],
    ["a time too large for a date", `${"9".repeat(14)}.${buildRowId(1)}`],
    ["a repeated parameter", ["1.a", "2.b"]],
  ])("treats %s as no cursor", (_name, text) => {
    expect(parseCursor(text)).toBeUndefined();
  });
});

describe("splitRowsIntoPage", () => {
  test("shows every row and no cursor when the page is not full", () => {
    const page = splitRowsIntoPage(buildRows(RUNS_PER_PAGE));

    expect(page.rows).toHaveLength(RUNS_PER_PAGE);
    expect(page.olderCursor).toBeUndefined();
  });

  test("drops the extra row and points at the last shown one", () => {
    const rows = buildRows(RUNS_PER_PAGE + 1);

    const page = splitRowsIntoPage(rows);

    expect(page.rows).toHaveLength(RUNS_PER_PAGE);
    expect(parseCursor(page.olderCursor)?.id).toBe(rows[RUNS_PER_PAGE - 1]?.id);
  });

  test("answers an empty page for no rows", () => {
    expect(splitRowsIntoPage([])).toEqual({ rows: [], olderCursor: undefined });
  });
});
