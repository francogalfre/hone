import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

export type HoneDatabase = PgDatabase<PgQueryResultHKT>;
