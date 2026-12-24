import { z } from "zod";

const UNREADABLE_PART_TYPE = "unreadable";

const partSchema = z.object({
  type: z.string(),
  content: z.string().optional().catch(undefined),
});

export const partsSchema = z.array(partSchema.catch({ type: UNREADABLE_PART_TYPE }));

const messageSchema = z.object({
  role: z.string(),
  parts: partsSchema.catch([]),
});

export const messagesSchema = z.array(messageSchema.nullable().catch(null));

export type Part = z.infer<typeof partSchema>;
