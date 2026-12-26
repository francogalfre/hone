CREATE TABLE "scores" (
	"run_id" text NOT NULL,
	"scorer_name" text NOT NULL,
	"scorer_version" text NOT NULL,
	"label" text NOT NULL,
	"score" double precision NOT NULL,
	"is_passing" boolean NOT NULL,
	"reason" text NOT NULL,
	"input_tokens" bigint,
	"output_tokens" bigint,
	"model_id" text NOT NULL,
	"judged_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "scores_run_id_scorer_name_scorer_version_pk" PRIMARY KEY("run_id","scorer_name","scorer_version")
);
--> statement-breakpoint
ALTER TABLE "scores" ADD CONSTRAINT "scores_run_id_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."runs"("id") ON DELETE cascade ON UPDATE no action;