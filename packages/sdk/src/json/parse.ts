import type { JsonValue } from "@hone/sdk/json/schema";

export function parseJsonText(text: string): JsonValue | undefined {
  try {
    const parsed: JsonValue = JSON.parse(text);

    return parsed;
  } catch {
    return undefined;
  }
}
