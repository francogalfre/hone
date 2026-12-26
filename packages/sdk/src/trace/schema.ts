import { z } from "zod";

export const outcomeSchema = z.enum(["completed", "failed"]);

const messageSchema = z.object({ role: z.string(), text: z.string() });

const stepBaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  startedAt: z.date(),
  endedAt: z.date(),
  outcome: outcomeSchema,
  failureReason: z.string().nullable(),
});

const modelStepSchema = stepBaseSchema.extend({
  kind: z.literal("model"),
  inputTokens: z.number().int(),
  outputTokens: z.number().int(),
  answer: z.string(),
});

const toolStepSchema = stepBaseSchema.extend({
  kind: z.literal("tool"),
  arguments: z.string(),
  response: z.string().nullable(),
});

const recordedStepSchema = z.discriminatedUnion("kind", [modelStepSchema, toolStepSchema]);

export const recordedRunSchema = z.object({
  id: z.string(),
  agent: z.string(),
  conversationId: z.string().nullable(),
  startedAt: z.date(),
  endedAt: z.date(),
  outcome: outcomeSchema,
  failureReason: z.string().nullable(),
  inputTokens: z.number().int(),
  outputTokens: z.number().int(),
  instructions: z.string(),
  messages: z.array(messageSchema),
  steps: z.array(recordedStepSchema),
});

export type Outcome = z.infer<typeof outcomeSchema>;
export type RecordedMessage = z.infer<typeof messageSchema>;
export type ModelStep = z.infer<typeof modelStepSchema>;
export type ToolStep = z.infer<typeof toolStepSchema>;
export type RecordedStep = z.infer<typeof recordedStepSchema>;
export type RecordedRun = z.infer<typeof recordedRunSchema>;
