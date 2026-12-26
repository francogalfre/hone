export const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]{0,20}PRIVATE KEY-----[A-Za-z0-9+/=\s]*(?:-----END [A-Z ]{0,20}PRIVATE KEY-----)?/g,
  /(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/g,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/gi,
  /\bauthorization["']?\s*[:=]\s*["']?Basic\s+[A-Za-z0-9+/=]{8,}/gi,
  /\bsk-[A-Za-z0-9_-]{20,}/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/g,
  /\bAIza[A-Za-z0-9_-]{35}/g,
  /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s:@/]{0,256}:[^\s@/]{1,256}@[^\s"'/]{1,256}/gi,
  /\bxox[bp]-[A-Za-z0-9-]{10,}/g,
  /\bvck_[A-Za-z0-9_-]{16,}/g,
];

export const EMAIL_PATTERN =
  /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

export const CARD_PATTERN = /(?<![\d.])(?:\d{4,6}(?:[ -]\d{3,6}){1,4}|\d{15,16})(?!\d)/g;

export const PHONE_PATTERN =
  /\+\d(?:[ .-]?\d|[ .-]?\(\d{1,4}\)){7,14}|(?<![\d-])\d{3}-\d{3}-\d{4}(?![\d-])|\(\d{2,4}\)[ .-]?\d{3,4}[ .-]?\d{3,4}/g;

export const SEPARATOR_PATTERN = /[ -]/g;

export const JSON_TEXT_PATTERN = /^\s*[[{]/;
