import type { ZodError } from "zod";

import { spanBatchSchema } from "@hone/sdk/wire/schema";

import { ISSUE_PATH_SEPARATOR } from "@/ingest/limits";
import { NOT_JSON_REASON, ROOT_PATH_LABEL } from "@/ingest/messages";
import type { BatchParsing } from "@/ingest/schema";

export function parseBatch(text: string): BatchParsing {
  try {
    return validateBatch(JSON.parse(text));
  } catch {
    return { kind: "invalid", reason: NOT_JSON_REASON };
  }
}

function validateBatch(content: ReturnType<typeof JSON.parse>): BatchParsing {
  const parsed = spanBatchSchema.safeParse(content);

  if (parsed.success) {
    return { kind: "batch", batch: parsed.data };
  }

  return { kind: "invalid", reason: describeFirstIssue(parsed.error.issues) };
}

function describeFirstIssue(issues: ZodError["issues"]): string {
  const [issue] = issues;

  if (issue === undefined) {
    return NOT_JSON_REASON;
  }

  const path = issue.path.length === 0 ? ROOT_PATH_LABEL : issue.path.join(ISSUE_PATH_SEPARATOR);

  return `${path}: ${issue.message}`;
}
