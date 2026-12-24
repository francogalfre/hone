import { describe, expect, test } from "bun:test";

import { parseCursor } from "@/runs/cursor";
import { RUNS_PER_PAGE } from "@/runs/limits";
import { splitRowsIntoPage } from "@/runs/paginate";
import { buildRow } from "@/../tests/runs/rows";

function buildRows(count: number) {
  return Array.from({ length: count }, (_unused, position) => buildRow(position));
}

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
