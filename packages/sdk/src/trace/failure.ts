import type { Span } from "@hone/sdk/wire/schema";
import {
  ERROR_STATUS_CODE,
  EXCEPTION_EVENT_NAME,
  EXCEPTION_MESSAGE_KEY,
} from "@hone/sdk/trace/keys";
import type { Outcome } from "@hone/sdk/trace/schema";

export function readOutcome(span: Span): Outcome {
  return span.status?.code === ERROR_STATUS_CODE ? "failed" : "completed";
}

export function readFailureReason(span: Span): string | null {
  if (readOutcome(span) === "completed") return null;

  const statusMessage = span.status?.message;

  if (statusMessage) return statusMessage;

  return readExceptionMessage(span) ?? null;
}

function readExceptionMessage(span: Span): string | undefined {
  const exception = span.events.find((event) => event.name === EXCEPTION_EVENT_NAME);

  return exception?.attributes.find((attribute) => attribute.key === EXCEPTION_MESSAGE_KEY)?.value
    .stringValue;
}
