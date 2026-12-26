import { isLuhnValid } from "@hone/sdk/redact/luhn";
import { MAXIMUM_CARD_DIGITS, MINIMUM_CARD_DIGITS } from "@hone/sdk/redact/limits";
import {
  CARD_PATTERN,
  EMAIL_PATTERN,
  PHONE_PATTERN,
  SECRET_PATTERNS,
  SEPARATOR_PATTERN,
} from "@hone/sdk/redact/patterns";
import {
  CARD_PLACEHOLDER,
  EMAIL_PLACEHOLDER,
  PHONE_PLACEHOLDER,
  SECRET_PLACEHOLDER,
} from "@hone/sdk/redact/placeholders";

const NULL_CHARACTER = "\u0000";

export function redactText(text: string): string {
  const storableText = text.replaceAll(NULL_CHARACTER, "");
  const withoutSecrets = SECRET_PATTERNS.reduce(
    (current, pattern) => current.replace(pattern, SECRET_PLACEHOLDER),
    storableText,
  );
  const withoutEmails = withoutSecrets.replace(EMAIL_PATTERN, EMAIL_PLACEHOLDER);
  const withoutCards = withoutEmails.replace(CARD_PATTERN, redactCardCandidate);

  return withoutCards.replace(PHONE_PATTERN, PHONE_PLACEHOLDER);
}

function redactCardCandidate(candidate: string): string {
  const digits = candidate.replace(SEPARATOR_PATTERN, "");
  const hasCardLength =
    digits.length >= MINIMUM_CARD_DIGITS && digits.length <= MAXIMUM_CARD_DIGITS;

  return hasCardLength && isLuhnValid(digits) ? CARD_PLACEHOLDER : candidate;
}
