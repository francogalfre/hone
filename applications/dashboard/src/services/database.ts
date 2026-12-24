import { openDatabase } from "@hone/database/client/open";
import type { HoneDatabase } from "@hone/database/client/schema";
import { findRun } from "@hone/database/runs/find";
import { insertRun } from "@hone/database/runs/insert";
import { listRuns } from "@hone/database/runs/list";
import type { InsertRunRequest, ListRunsRequest, RunRow } from "@hone/database/runs/schema";

import { readEnvironment } from "@/lib/environment";

let sharedDatabase: HoneDatabase | undefined;

function getDatabase(): HoneDatabase {
  sharedDatabase ??= openDatabase(readEnvironment(process.env).databaseUrl);

  return sharedDatabase;
}

export function listRunRows(request: ListRunsRequest): Promise<RunRow[]> {
  return listRuns(getDatabase(), request);
}

export function findRunRow(runId: string): Promise<RunRow | undefined> {
  return findRun(getDatabase(), runId);
}

export function saveRunRow(request: InsertRunRequest): Promise<void> {
  return insertRun(getDatabase(), request);
}
