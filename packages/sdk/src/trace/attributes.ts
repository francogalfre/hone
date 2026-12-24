import type { Span } from "@hone/sdk/wire/schema";
import { OPERATION_NAME_KEY } from "@hone/sdk/trace/keys";

export function readStringAttribute(span: Span, key: string): string | undefined {
  return span.attributes.find((attribute) => attribute.key === key)?.value.stringValue;
}

export function readIntegerAttribute(span: Span, key: string): number {
  const integerValue = span.attributes.find((attribute) => attribute.key === key)?.value.intValue;
  const parsedValue = Number(integerValue ?? 0);

  return Number.isSafeInteger(parsedValue) && parsedValue > 0 ? parsedValue : 0;
}

export function readOperation(span: Span): string | undefined {
  return readStringAttribute(span, OPERATION_NAME_KEY);
}
