import { describe, expect, test } from "bun:test";

import { openRun } from "@/controllers/runs";
import { COMPLETED_RUN_ID, loadCompletedBatch } from "@/../tests/support/fixture";
import { buildRow } from "@/../tests/support/rows";

const KNOWN_ROW = { ...buildRow(1), id: COMPLETED_RUN_ID };

async function findKnownRow(id: string) {
  return id === COMPLETED_RUN_ID ? KNOWN_ROW : undefined;
}

describe("openRun", () => {
  test("loads the row and reads the run from its trace", async () => {
    const batch = await loadCompletedBatch();

    const opened = await openRun({
      id: COMPLETED_RUN_ID,
      findRow: findKnownRow,
      loadTrace: async () => batch,
    });

    expect(opened?.row).toEqual(KNOWN_ROW);
    expect(opened?.run?.steps).toHaveLength(3);
  });

  test("keeps the row when the trace is gone", async () => {
    const opened = await openRun({
      id: COMPLETED_RUN_ID,
      findRow: findKnownRow,
      loadTrace: async () => undefined,
    });

    expect(opened?.row).toEqual(KNOWN_ROW);
    expect(opened?.run).toBeUndefined();
  });

  test("answers nothing for an unknown id", async () => {
    const unknownId = `${"a".repeat(32)}-${"b".repeat(16)}`;

    const opened = await openRun({
      id: unknownId,
      findRow: findKnownRow,
      loadTrace: async () => undefined,
    });

    expect(opened).toBeUndefined();
  });

  test("never asks the database about an id that is not hex", async () => {
    let askedCount = 0;

    const opened = await openRun({
      id: "../../etc/passwd",
      findRow: async () => {
        askedCount += 1;

        return undefined;
      },
      loadTrace: async () => undefined,
    });

    expect(opened).toBeUndefined();
    expect(askedCount).toBe(0);
  });
});
