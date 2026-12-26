import { beforeEach, describe, expect, test } from "bun:test";

import type { HoneDatabase } from "@hone/database/client/schema";
import { insertRun } from "@hone/database/runs/insert";
import { hasScore } from "@hone/database/scores/has";
import { insertScore } from "@hone/database/scores/insert";
import { listScoresOfRun } from "@hone/database/scores/list";

import { openMemoryDatabase } from "@tests/support/memory";
import { buildRun, buildScore, buildStartTime } from "@tests/support/recorded";

const TRACE_PATHNAME = "traces/run.json";

describe("insertScore", () => {
  let database: HoneDatabase;

  beforeEach(async () => {
    database = await openMemoryDatabase();
    await insertRun(database, {
      run: buildRun("run", buildStartTime(0)),
      tracePathname: TRACE_PATHNAME,
    });
  });

  test("stores a score with its scorer version and a null token count", async () => {
    const wasInserted = await insertScore(database, buildScore("run", "task", "v1"));
    const [row] = await listScoresOfRun(database, "run");

    expect(wasInserted).toBe(true);
    expect(row?.scorerVersion).toBe("v1");
    expect(row?.inputTokens).toBe(1200);
    expect(row?.outputTokens).toBeNull();
    expect(row?.judgedAt).toBeInstanceOf(Date);
  });

  test("does nothing for the same run, scorer and version", async () => {
    await insertScore(database, buildScore("run", "task", "v1"));
    const duplicate = { ...buildScore("run", "task", "v1"), label: "failed" };
    const wasInserted = await insertScore(database, duplicate);
    const rows = await listScoresOfRun(database, "run");

    expect(wasInserted).toBe(false);
    expect(rows.map((row) => row.label)).toEqual(["done"]);
  });

  test("keeps a score for each scorer version", async () => {
    await insertScore(database, buildScore("run", "task", "v1"));
    await insertScore(database, buildScore("run", "task", "v2"));

    expect(await listScoresOfRun(database, "run")).toHaveLength(2);
  });

  test("reports whether a score exists for one version", async () => {
    await insertScore(database, buildScore("run", "task", "v1"));
    const key = { runId: "run", scorerName: "task" };

    expect(await hasScore(database, { ...key, scorerVersion: "v1" })).toBe(true);
    expect(await hasScore(database, { ...key, scorerVersion: "v2" })).toBe(false);
  });

  test("rejects a score for a run that does not exist", async () => {
    const insertion = insertScore(database, buildScore("missing", "task", "v1"));

    await expect(insertion).rejects.toThrow();
  });
});
