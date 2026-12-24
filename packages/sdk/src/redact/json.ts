import { z } from "zod";

import type { JsonObject, JsonValue } from "@hone/sdk/json/schema";
import { isSecretKey } from "@hone/sdk/redact/keys";
import { MAXIMUM_JSON_DEPTH } from "@hone/sdk/redact/limits";
import { SECRET_PLACEHOLDER } from "@hone/sdk/redact/placeholders";
import { redactText } from "@hone/sdk/redact/text";

export function redactJsonValue(jsonValue: JsonValue, depth: number): JsonValue {
  if (depth > MAXIMUM_JSON_DEPTH) return SECRET_PLACEHOLDER;

  if (Array.isArray(jsonValue)) return jsonValue.map((entry) => redactJsonValue(entry, depth + 1));

  if (jsonValue instanceof Object) return redactJsonObject(jsonValue, depth);

  const text = z.string().safeParse(jsonValue);

  return text.success ? redactText(text.data) : jsonValue;
}

function redactJsonObject(jsonObject: JsonObject, depth: number): JsonValue {
  return Object.fromEntries(
    Object.entries(jsonObject).map(([key, entry]) => [
      key,
      isSecretKey(key) ? SECRET_PLACEHOLDER : redactJsonValue(entry, depth + 1),
    ]),
  );
}
