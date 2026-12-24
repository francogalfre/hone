import { z } from "zod";

import { SCORER_NAME_PATTERN, SINGLE_LINE_PATTERN } from "@hone/loop/judge/patterns";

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

export type ScorerLabel = z.infer<typeof labelSchema>;
export type ScorerFrontMatter = z.infer<typeof frontMatterSchema>;
export type Scorer = ScorerFrontMatter & { fileName: string; rubric: string };
export type ParseScorerRequest = { fileName: string; content: string };
