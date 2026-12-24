import {
  bigint,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const TIMESTAMP_PRECISION_IN_MILLISECONDS_DIGITS = 3;

export const outcomeEnum = pgEnum("outcome", ["completed", "failed"]);

export const stepKindEnum = pgEnum("step_kind", ["model", "tool"]);

export const runs = pgTable(
  "runs",
  {
    id: text("id").primaryKey(),
    agent: text("agent").notNull(),
    conversationId: text("conversation_id"),
    startedAt: timestamp("started_at", {
      mode: "date",
      withTimezone: true,
      precision: TIMESTAMP_PRECISION_IN_MILLISECONDS_DIGITS,
    }).notNull(),
    endedAt: timestamp("ended_at", {
      mode: "date",
      withTimezone: true,
      precision: TIMESTAMP_PRECISION_IN_MILLISECONDS_DIGITS,
    }).notNull(),
    outcome: outcomeEnum("outcome").notNull(),
    inputTokens: bigint("input_tokens", { mode: "number" }).notNull(),
    outputTokens: bigint("output_tokens", { mode: "number" }).notNull(),
    tracePathname: text("trace_pathname").notNull(),
    createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("runs_newest_first_index").on(
      table.startedAt.desc().nullsFirst(),
      table.id.desc().nullsFirst(),
    ),
  ],
);

export const steps = pgTable(
  "steps",
  {
    runId: text("run_id")
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    stepId: text("step_id").notNull(),
    kind: stepKindEnum("kind").notNull(),
    name: text("name").notNull(),
    startedAt: timestamp("started_at", {
      mode: "date",
      withTimezone: true,
      precision: TIMESTAMP_PRECISION_IN_MILLISECONDS_DIGITS,
    }).notNull(),
    endedAt: timestamp("ended_at", {
      mode: "date",
      withTimezone: true,
      precision: TIMESTAMP_PRECISION_IN_MILLISECONDS_DIGITS,
    }).notNull(),
    outcome: outcomeEnum("outcome").notNull(),
    inputTokens: bigint("input_tokens", { mode: "number" }),
    outputTokens: bigint("output_tokens", { mode: "number" }),
  },
  (table) => [primaryKey({ columns: [table.runId, table.position] })],
);
