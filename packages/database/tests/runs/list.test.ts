import { beforeEach, describe, expect, test } from "bun:test";

import type { HoneDatabase } from "@hone/database/client/schema";
import { insertRun } from "@hone/database/runs/insert";
import { listRuns } from "@hone/database/runs/list";
import type { RunRow } from "@hone/database/runs/schema";

import { openMemoryDatabase } from "@tests/support/memory";
import { buildRun, buildStartTime } from "@tests/support/recorded";

const TRACE_PATHNAME = "traces/run.json";

async function insertAt(
  database: HoneDatabase,
  id: string,
  offsetInSeconds: number,
): Promise<void> {
  const run = buildRun(id, buildStartTime(offsetInSeconds));

  await insertRun(database, { run, tracePathname: TRACE_PATHNAME });
}

function toIds(rows: RunRow[]): string[] {
  return rows.map((row) => row.id);
}

function lastOf(rows: RunRow[]): RunRow {
  const last = rows[rows.length - 1];

  if (last === undefined) {
    throw new Error("expected a page with at least one run");
  }

  return last;
}

describe("listRuns", () => {
  let database: HoneDatabase;

  beforeEach(async () => {
    database = await openMemoryDatabase();
  });

  test("lists the newest run first", async () => {
    await insertAt(database, "old", 0);
    await insertAt(database, "new", 60);
    await insertAt(database, "middle", 30);

    expect(toIds(await listRuns(database, { limit: 10 }))).toEqual(["new", "middle", "old"]);
  });

  test("pages through runs that start at the same instant without skipping or repeating", async () => {
    await insertAt(database, "a", 0);
    await insertAt(database, "b", 0);
    await insertAt(database, "c", 0);
    await insertAt(database, "d", 60);
    await insertAt(database, "e", 60);

    const firstPage = await listRuns(database, { limit: 2 });
    const secondPage = await listRuns(database, { limit: 2, before: lastOf(firstPage) });
    const thirdPage = await listRuns(database, { limit: 2, before: lastOf(secondPage) });
    const seen = [...firstPage, ...secondPage, ...thirdPage].map((row) => row.id);

    expect(seen).toEqual(["e", "d", "c", "b", "a"]);
  });

  test("returns nothing when no run is older than the cursor", async () => {
    await insertAt(database, "only", 0);

    const before = { startedAt: buildStartTime(0), id: "only" };

    expect(await listRuns(database, { limit: 10, before })).toEqual([]);
  });
});
