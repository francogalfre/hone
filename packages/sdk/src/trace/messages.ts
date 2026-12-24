import type { Span } from "@hone/sdk/wire/schema";
import { messagesSchema, partsSchema } from "@hone/sdk/genai/schema";
import type { Part } from "@hone/sdk/genai/schema";
import { parseJsonText } from "@hone/sdk/json/parse";
import { readStringAttribute } from "@hone/sdk/trace/attributes";
import { OUTPUT_MESSAGES_KEY, SYSTEM_INSTRUCTIONS_KEY } from "@hone/sdk/trace/keys";
import type { RecordedMessage } from "@hone/sdk/trace/schema";

const TEXT_PART_TYPE = "text";
const TEXT_SEPARATOR = "\n";

export function readInstructions(span: Span): string {
  const text = readStringAttribute(span, SYSTEM_INSTRUCTIONS_KEY);

  if (text === undefined) return "";

  const parts = partsSchema.safeParse(parseJsonText(text));

  return parts.success ? joinTextParts(parts.data) : "";
}

export function readMessages(span: Span, key: string): RecordedMessage[] {
  const text = readStringAttribute(span, key);

  if (text === undefined) return [];

  const messages = messagesSchema.safeParse(parseJsonText(text));

  if (!messages.success) return [];

  return messages.data
    .flatMap((message) => (message === null ? [] : [message]))
    .map((message) => ({ role: message.role, text: joinTextParts(message.parts) }))
    .filter((message) => message.text !== "");
}

export function readAnswer(span: Span): string {
  return readMessages(span, OUTPUT_MESSAGES_KEY)
    .map((message) => message.text)
    .join(TEXT_SEPARATOR);
}

function joinTextParts(parts: Part[]): string {
  return parts
    .flatMap((part) =>
      part.type === TEXT_PART_TYPE && part.content !== undefined ? [part.content] : [],
    )
    .join(TEXT_SEPARATOR);
}
