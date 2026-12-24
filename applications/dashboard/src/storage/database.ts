import { openDatabase } from "@hone/database/client/open";
import type { HoneDatabase } from "@hone/database/client/schema";

import { readEnvironment } from "@/environment/read";

let sharedDatabase: HoneDatabase | undefined;

export function getDatabase(): HoneDatabase {
  sharedDatabase ??= openDatabase(readEnvironment(process.env).databaseUrl);

  return sharedDatabase;
}
