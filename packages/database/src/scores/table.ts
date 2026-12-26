import {
  bigint,
  boolean,
  doublePrecision,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { runs } from "@hone/database/runs/table";

export const scores = pgTable(
  "scores",
  {
    runId: text("run_id")
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    scorerName: text("scorer_name").notNull(),
    scorerVersion: text("scorer_version").notNull(),
    label: text("label").notNull(),
    score: doublePrecision("score").notNull(),
    isPassing: boolean("is_passing").notNull(),
    reason: text("reason").notNull(),
    inputTokens: bigint("input_tokens", { mode: "number" }),
    outputTokens: bigint("output_tokens", { mode: "number" }),
    modelId: text("model_id").notNull(),
    judgedAt: timestamp("judged_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.runId, table.scorerName, table.scorerVersion] })],
);
