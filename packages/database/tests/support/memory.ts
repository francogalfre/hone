import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import type { HoneDatabase } from "@hone/database/client/schema";

const MIGRATIONS_FOLDER_PATH = new URL("../../migrations", import.meta.url).pathname;

export async function openMemoryDatabase(): Promise<HoneDatabase> {
  const database = drizzle(new PGlite());

  await migrate(database, { migrationsFolder: MIGRATIONS_FOLDER_PATH });

  return database;
}
