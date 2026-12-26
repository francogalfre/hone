import { expect, test } from "bun:test";

import { findRun } from "@hone/database/runs/find";

import { openMemoryDatabase } from "@tests/support/memory";

test("returns undefined for an unknown run id", async () => {
  const database = await openMemoryDatabase();

  expect(await findRun(database, "missing")).toBeUndefined();
});
