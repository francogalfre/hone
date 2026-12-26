import type { Attribute, Span, SpanEvent } from "@hone/sdk/wire/schema";
import { redactAttribute } from "@hone/sdk/redact/attribute";
import { redactText } from "@hone/sdk/redact/text";
import { EXCEPTION_STACKTRACE_KEY } from "@hone/sdk/trace/keys";

export function redactSpan(span: Span): Span {
  return {
    ...span,
    name: redactText(span.name),
    attributes: redactAttributes(span.attributes),
    events: span.events.map(redactEvent),
    status: span.status && {
      ...span.status,
      message: span.status.message && redactText(span.status.message),
    },
  };
}

function redactEvent(event: SpanEvent): SpanEvent {
  return { ...event, attributes: redactAttributes(event.attributes) };
}

function redactAttributes(attributes: Attribute[]): Attribute[] {
  return attributes
    .filter((attribute) => attribute.key !== EXCEPTION_STACKTRACE_KEY)
    .map(redactAttribute);
}
