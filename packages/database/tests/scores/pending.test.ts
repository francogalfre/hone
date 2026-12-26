import { beforeEach, describe, expect, test } from "bun:test";

import type { HoneDatabase } from "@hone/database/client/schema";
import { insertRun } from "@hone/database/runs/insert";
import { insertScore } from "@hone/database/scores/insert";
import { findRunsToJudge } from "@hone/database/scores/pending";

import { openMemoryDatabase } from "@tests/support/memory";
import { buildRun, buildScore, buildStartTime } from "@tests/support/recorded";

const REQUEST = {
  scorerName: "task",
  scorerVersion: "v1",
  startedSince: buildStartTime(100),
  limit: 10,
};

async function insertAt(
  database: HoneDatabase,
  id: string,
  offsetInSeconds: number,
): Promise<void> {
  const run = buildRun(id, buildStartTime(offsetInSeconds));

  await insertRun(database, { run, tracePathname: `${id}.json` });
}

describe("findRunsToJudge", () => {
  let database: HoneDatabase;

  beforeEach(async () => {
    database = await openMemoryDatabase();
  });

  test("lists runs inside the window, newest first, and leaves older ones out", async () => {
    await insertAt(database, "too-old", 50);
    await insertAt(database, "edge", 100);
    await insertAt(database, "newest", 300);

    expect(await findRunsToJudge(database, REQUEST)).toEqual(["newest", "edge"]);
  });

  test("leaves out runs that already have a score for this scorer version", async () => {
    await insertAt(database, "judged", 200);
    await insertAt(database, "waiting", 210);
    await insertScore(database, buildScore("judged", "task", "v1"));

    expect(await findRunsToJudge(database, REQUEST)).toEqual(["waiting"]);
  });

  test("lists a run again for a new scorer version or another scorer", async () => {
    await insertAt(database, "run", 200);
    await insertScore(database, buildScore("run", "task", "v1"));

    expect(await findRunsToJudge(database, { ...REQUEST, scorerVersion: "v2" })).toEqual(["run"]);
    expect(await findRunsToJudge(database, { ...REQUEST, scorerName: "tone" })).toEqual(["run"]);
  });

  test("stops at the limit", async () => {
    await insertAt(database, "a", 200);
    await insertAt(database, "b", 210);
    await insertAt(database, "c", 220);

    expect(await findRunsToJudge(database, { ...REQUEST, limit: 2 })).toEqual(["c", "b"]);
  });
});
