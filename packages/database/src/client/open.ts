import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

import type { HoneDatabase } from "@hone/database/client/schema";

const MAXIMUM_USES_PER_CONNECTION = 1;

export function openDatabase(databaseUrl: string): HoneDatabase {
  const pool = new Pool({
    connectionString: databaseUrl,
    maxUses: MAXIMUM_USES_PER_CONNECTION,
  });

  return drizzle(pool);
}
