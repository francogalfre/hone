import type { Attribute, AttributeScalar, AttributeValue } from "@hone/sdk/wire/schema";
import { parseJsonText } from "@hone/sdk/json/parse";
import { redactJsonValue } from "@hone/sdk/redact/json";
import { isSecretKey } from "@hone/sdk/redact/keys";
import { JSON_TEXT_PATTERN } from "@hone/sdk/redact/patterns";
import { SECRET_PLACEHOLDER } from "@hone/sdk/redact/placeholders";
import { redactText } from "@hone/sdk/redact/text";

const KEY_SEPARATOR = ".";

export function redactAttribute(attribute: Attribute): Attribute {
  const lastKeySegment = attribute.key.split(KEY_SEPARATOR).at(-1) ?? "";
  const redactString = isSecretKey(lastKeySegment) ? redactWholeString : redactAttributeText;

  return { key: attribute.key, value: redactValue(attribute.value, redactString) };
}

function redactValue(
  attributeValue: AttributeValue,
  redactString: (text: string) => string,
): AttributeValue {
  const redacted = redactScalar(attributeValue, redactString);

  if (attributeValue.arrayValue === undefined) return redacted;

  return {
    ...redacted,
    arrayValue: {
      values: attributeValue.arrayValue.values.map((entry) => redactScalar(entry, redactString)),
    },
  };
}

function redactScalar<Scalar extends AttributeScalar>(
  scalar: Scalar,
  redactString: (text: string) => string,
): Scalar {
  if (scalar.stringValue === undefined) return scalar;

  return { ...scalar, stringValue: redactString(scalar.stringValue) };
}

function redactWholeString(): string {
  return SECRET_PLACEHOLDER;
}

function redactAttributeText(text: string): string {
  if (!JSON_TEXT_PATTERN.test(text)) return redactText(text);

  const parsed = parseJsonText(text);

  if (Array.isArray(parsed) || parsed instanceof Object) {
    return JSON.stringify(redactJsonValue(parsed, 0));
  }

  return redactText(text);
}
