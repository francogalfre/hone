import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "bun:test";

import type { HoneDatabase } from "@hone/database/client/schema";
import { findRun } from "@hone/database/runs/find";
import { insertRun } from "@hone/database/runs/insert";
import { steps } from "@hone/database/runs/table";

import { openMemoryDatabase } from "@tests/support/memory";
import { buildModelStep, buildRun, buildStartTime } from "@tests/support/recorded";

const TRACE_PATHNAME = "traces/run-1.json";

describe("insertRun", () => {
  let database: HoneDatabase;

  beforeEach(async () => {
    database = await openMemoryDatabase();
  });

  test("stores the run and its steps and reads them back", async () => {
    const run = buildRun("run-1", buildStartTime(0));

    await insertRun(database, { run, tracePathname: TRACE_PATHNAME });

    const row = await findRun(database, "run-1");
    const stepRows = await database.select().from(steps).orderBy(steps.position);

    expect(row?.tracePathname).toBe(TRACE_PATHNAME);
    expect(row?.startedAt).toEqual(run.startedAt);
    expect(row?.outcome).toBe("completed");
    expect(stepRows.map((step) => step.kind)).toEqual(["model", "tool"]);
    expect(stepRows[0]?.inputTokens).toBe(10);
    expect(stepRows[1]?.inputTokens).toBeNull();
  });

  test("keeps no trace text in any column", async () => {
    await insertRun(database, {
      run: buildRun("run-1", buildStartTime(0)),
      tracePathname: TRACE_PATHNAME,
    });

    const row = await findRun(database, "run-1");
    const stepRows = await database.select().from(steps);
    const stored = JSON.stringify([row, stepRows]);

    expect(stored).not.toContain("private");
  });

  test("ignores a run that was already inserted without duplicating steps", async () => {
    const request = { run: buildRun("run-1", buildStartTime(0)), tracePathname: TRACE_PATHNAME };

    await insertRun(database, request);
    await insertRun(database, request);

    const stepRows = await database.select().from(steps).where(eq(steps.runId, "run-1"));

    expect(stepRows).toHaveLength(2);
  });

  test("stores a run that has no steps", async () => {
    const run = { ...buildRun("run-1", buildStartTime(0)), steps: [] };

    await insertRun(database, { run, tracePathname: TRACE_PATHNAME });

    expect(await findRun(database, "run-1")).toBeDefined();
  });

  test("stores nothing when one step is invalid", async () => {
    const invalidStep = { ...buildModelStep(1), inputTokens: 1.5 };
    const run = {
      ...buildRun("run-1", buildStartTime(0)),
      steps: [buildModelStep(0), invalidStep],
    };

    await expect(insertRun(database, { run, tracePathname: TRACE_PATHNAME })).rejects.toThrow();

    expect(await findRun(database, "run-1")).toBeUndefined();
    expect(await database.select().from(steps)).toHaveLength(0);
  });
});
