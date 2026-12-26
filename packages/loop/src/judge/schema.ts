import type { LanguageModel } from "ai";
import { z } from "zod";

import { SCORER_NAME_PATTERN, SINGLE_LINE_PATTERN } from "@hone/loop/judge/patterns";
import type { RecordedRun } from "@hone/sdk/trace/schema";

const MINIMUM_LABEL_COUNT = 2;

const nameSchema = z
  .string()
  .regex(
    SCORER_NAME_PATTERN,
    "must be lowercase letters, digits and hyphens, starting with a letter",
  );

const textSchema = z.string().trim().min(1, "must not be empty");

const unitIntervalSchema = z.number().min(0).max(1);

const labelSchema = z.strictObject({
  name: nameSchema,
  score: unitIntervalSchema,
  definition: textSchema,
  example: textSchema,
});

const frontMatterFieldsSchema = z.strictObject({
  name: nameSchema,
  description: textSchema.regex(SINGLE_LINE_PATTERN, "must be one line"),
  stage: z.literal("run"),
  threshold: unitIntervalSchema,
  sampleRate: unitIntervalSchema,
  labels: z.array(labelSchema).min(MINIMUM_LABEL_COUNT),
});

const frontMatterSchema = frontMatterFieldsSchema
  .superRefine(({ labels }, context) => {
    const seenNames = new Set<string>();

    labels.forEach((label, index) => {
      if (seenNames.has(label.name)) {
        context.addIssue({
          code: "custom",
          path: ["labels", index, "name"],
          message: `the label name "${label.name}" is used twice`,
        });
      }

      seenNames.add(label.name);
    });
  })
  .refine(({ labels, threshold }) => labels.some((label) => label.score >= threshold), {
    path: ["labels"],
    message: "no label has a score at or above the threshold, so no run could pass",
  })
  .refine(({ labels, threshold }) => labels.some((label) => label.score < threshold), {
    path: ["labels"],
    message: "no label has a score below the threshold, so no run could fail",
  });

export const scorerDocumentSchema = z.strictObject({
  frontMatter: frontMatterSchema,
  body: z.string().trim().min(1, "the rubric after the front matter must not be empty"),
});

export const judgeAnswerSchema = z.object({
  reason: z.string().trim().min(1),
  label: z.string(),
});

export type ScorerLabel = z.infer<typeof labelSchema>;
export type ScorerFrontMatter = z.infer<typeof frontMatterSchema>;
export type Scorer = ScorerFrontMatter & { fileName: string; rubric: string; version: string };
export type ScorerVersionContent = Pick<
  Scorer,
  "name" | "description" | "stage" | "threshold" | "labels" | "rubric"
>;
export type SampleRunRequest = { runId: string; scorerName: string; sampleRate: number };
export type ParseScorerRequest = { fileName: string; content: string };
export type JudgeAnswer = z.infer<typeof judgeAnswerSchema>;
export type JudgeRunRequest = { run: RecordedRun; scorer: Scorer; model: LanguageModel };
export type JudgmentUsage = { inputTokens: number | null; outputTokens: number | null };
export type Judgment = {
  scorerName: string;
  label: string;
  score: number;
  isPassing: boolean;
  reason: string;
  usage: JudgmentUsage;
  modelId: string;
};
export type JudgeAnswerErrorDetails = {
  scorerName: string;
  runId: string;
  problem: string;
  usage: JudgmentUsage | null;
};
export type JudgeModelErrorDetails = {
  scorerName: string;
  runId: string;
  failureName: string;
  statusCode: number | null;
  isRetryable: boolean | null;
};
export type ModelReply = { answer: JudgeAnswer; usage: JudgmentUsage; modelId: string };
