import { z } from "zod";

const attributeScalarSchema = z.object({
  stringValue: z.string().optional(),
  intValue: z.union([z.number(), z.string()]).optional(),
  doubleValue: z.number().optional(),
  boolValue: z.boolean().optional(),
});

const attributeValueSchema = attributeScalarSchema.extend({
  arrayValue: z.object({ values: z.array(attributeScalarSchema) }).optional(),
});

const attributeSchema = z.object({ key: z.string(), value: attributeValueSchema });

const spanEventSchema = z.object({
  name: z.string(),
  attributes: z.array(attributeSchema).default([]),
});

const nanosecondsSchema = z.string().regex(/^\d+$/);

export const spanSchema = z.object({
  traceId: z.string().min(1),
  spanId: z.string().min(1),
  parentSpanId: z.string().optional(),
  name: z.string(),
  startTimeUnixNano: nanosecondsSchema,
  endTimeUnixNano: nanosecondsSchema,
  attributes: z.array(attributeSchema).default([]),
  events: z.array(spanEventSchema).default([]),
  status: z.object({ code: z.number().default(0), message: z.string().optional() }).optional(),
});

const scopeSpansSchema = z.object({ spans: z.array(spanSchema) });

const resourceSpansSchema = z.object({ scopeSpans: z.array(scopeSpansSchema) });

export const spanBatchSchema = z.object({ resourceSpans: z.array(resourceSpansSchema).min(1) });

export type Attribute = z.infer<typeof attributeSchema>;
export type AttributeValue = z.infer<typeof attributeValueSchema>;
export type AttributeScalar = z.infer<typeof attributeScalarSchema>;
export type SpanEvent = z.infer<typeof spanEventSchema>;
export type Span = z.infer<typeof spanSchema>;
export type SpanBatch = z.infer<typeof spanBatchSchema>;
