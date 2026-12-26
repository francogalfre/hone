import { beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";

import type { HoneDatabase } from "@hone/database/client/schema";
import { insertRun } from "@hone/database/runs/insert";
import { runs } from "@hone/database/runs/table";
import { insertScore } from "@hone/database/scores/insert";
import { listScoresOfRun } from "@hone/database/scores/list";

import { openMemoryDatabase } from "@tests/support/memory";
import { buildRun, buildScore, buildStartTime } from "@tests/support/recorded";

describe("listScoresOfRun", () => {
  let database: HoneDatabase;

  beforeEach(async () => {
    database = await openMemoryDatabase();
    await insertRun(database, { run: buildRun("run", buildStartTime(0)), tracePathname: "a.json" });
    await insertRun(database, {
      run: buildRun("other", buildStartTime(0)),
      tracePathname: "b.json",
    });
  });

  test("lists only the scores of one run, ordered by scorer name", async () => {
    await insertScore(database, buildScore("run", "tone", "v1"));
    await insertScore(database, buildScore("run", "task", "v1"));
    await insertScore(database, buildScore("other", "task", "v1"));

    const rows = await listScoresOfRun(database, "run");

    expect(rows.map((row) => row.scorerName)).toEqual(["task", "tone"]);
  });

  test("lists nothing for a run that was never judged", async () => {
    expect(await listScoresOfRun(database, "run")).toEqual([]);
  });

  test("removes the scores when the run is deleted", async () => {
    await insertScore(database, buildScore("run", "task", "v1"));
    await database.delete(runs).where(eq(runs.id, "run"));

    expect(await listScoresOfRun(database, "run")).toEqual([]);
  });
});
