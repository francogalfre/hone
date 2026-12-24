import { describe, expect, test } from "bun:test";

import { redactText } from "@hone/sdk/redact/text";

const REDACTIONS: [string, string, string][] = [
  ["a bearer token", "Authorization: Bearer abcdefghijklmnop1234567890", "Authorization: [secret]"],
  ["a basic authorization header", "authorization: Basic dXNlcjpwYXNzd29yZA==", "[secret]"],
  ["an sk key", "key sk-proj-abcdefghijklmnopqrstuvwx1234 here", "key [secret] here"],
  ["a github personal token", "token ghp_abcdefghijklmnopqrstuvwxyz0123456789", "token [secret]"],
  ["a github oauth token", "gho_abcdefghijklmnopqrstuvwxyz0123456789", "[secret]"],
  ["a fine grained github token", "github_pat_11ABCDEFG0abcdefghijkl_mnopqrstuvwxyz", "[secret]"],
  ["an aws access key", "id AKIAIOSFODNN7EXAMPLE end", "id [secret] end"],
  ["a slack bot token", "xoxb-1234567890-abcdefghij", "[secret]"],
  ["a slack user token", "xoxp-1234567890-abcdefghij", "[secret]"],
  ["a vercel key", "vck_abcdefghijklmnopqrstuvwxyz012345", "[secret]"],
  [
    "a pem private key",
    "before -----BEGIN RSA PRIVATE KEY-----\nMIIEvQIBADAN\nabc+/=\n-----END RSA PRIVATE KEY----- after",
    "before [secret] after",
  ],
  ["a truncated pem private key", "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADAN", "[secret]"],
  [
    "a jwt",
    "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PK",
    "[secret]",
  ],
  ["a github app token", "ghs_abcdefghijklmnopqrstuvwxyz0123456789", "[secret]"],
  ["a stripe key", "key sk_live_abcdefghijklmnop1234", "key [secret]"],
  ["a google key", `key AIza${"a".repeat(35)}`, "key [secret]"],
  ["a url with a password", "use postgres://ana:hunter2@db:5432/app", "use [secret]/app"],
  ["a phone in the american format", "call 555-123-4567 now", "call [phone] now"],
  ["a null byte", "a\u0000b", "ab"],
  ["an email address", "mail ana.perez+test@example.co.uk now", "mail [email] now"],
  ["a grouped card", "card 4111 1111 1111 1111 ok", "card [card] ok"],
  ["a hyphenated card", "4111-1111-1111-1111", "[card]"],
  ["a sixteen digit card", "4111111111111111", "[card]"],
  ["a fifteen digit card", "378282246310005", "[card]"],
  ["a grouped amex card", "3782 822463 10005", "[card]"],
  ["an international phone", "call +54 9 11 1234-5678 today", "call [phone] today"],
  ["a phone with a plus and an area code", "+1 (555) 123-4567", "[phone]"],
  ["a phone with a parenthesised area code", "call (555) 123-4567", "call [phone]"],
  ["an email and a card together", "a@b.com and 4111 1111 1111 1111", "[email] and [card]"],
];

const UNTOUCHED: [string, string][] = [
  ["a card number that fails the luhn check", "4111 1111 1111 1112"],
  ["epoch milliseconds", "at 1798130347670 ms"],
  ["an iso timestamp", "2026-12-24T10:30:00.123Z"],
  ["two adjacent iso dates", "2026-01-01 2026-01-31"],
  ["an ipv4 address", "192.168.100.200"],
  ["an uuid", "123e4567-e89b-12d3-a456-426614174000"],
  ["a package version", "react@19.0.0"],
  ["a phone number without a plus or parentheses", "call 555 123 4567"],
  ["a short bearer word", "bearer tokens are fine"],
  ["the word basic in prose", "authorization is basic information"],
  ["an ordinary sentence", "Ana has a cleaning on friday at 10:00."],
  ["a url without a password", "see https://example.com:3000/path"],
  ["a span id", "aa3b3a9d126c6e42"],
];

describe("redactText", () => {
  test.each(REDACTIONS)("redacts %s", (_name, input, expected) => {
    expect(redactText(input)).toBe(expected);
  });

  test.each(UNTOUCHED)("leaves %s alone", (_name, input) => {
    expect(redactText(input)).toBe(input);
  });

  test("is idempotent", () => {
    const once = redactText("a@b.com 4111 1111 1111 1111 Bearer abcdefghijklmnop1234");

    expect(redactText(once)).toBe(once);
  });
});

const MEGABYTE = 1_000_000;

const PATHOLOGICAL_INPUTS: [string, string][] = [
  ["one megabyte of the letter a", "a".repeat(MEGABYTE)],
  ["one megabyte of a.a.a.", "a.a.".repeat(MEGABYTE / 4) + "a."],
  ["one megabyte of a@a@a@", "a@".repeat(MEGABYTE / 2)],
  ["one megabyte of digits", "1".repeat(MEGABYTE)],
  ["one megabyte of single digits and spaces", "1 ".repeat(MEGABYTE / 2)],
  ["one megabyte of hyphenated digits", "12-".repeat(MEGABYTE / 3)],
  ["one megabyte of private key headers", "-----BEGIN PRIVATE KEY-----".repeat(MEGABYTE / 27)],
  ["one megabyte of bearer words", "Bearer ".repeat(MEGABYTE / 7)],
  ["one megabyte of spaces after bearer", "Bearer" + " ".repeat(MEGABYTE)],
  ["one megabyte of sk prefixes", "sk-".repeat(MEGABYTE / 3)],
  ["one megabyte of jwt prefixes", "eyJ".repeat(MEGABYTE / 3)],
  ["one megabyte of separated jwt prefixes", "eyJ-".repeat(MEGABYTE / 4)],
  ["one megabyte of url schemes", "ab://".repeat(MEGABYTE / 5)],
  ["one megabyte of url passwords", "a://b:c".repeat(MEGABYTE / 7)],
  ["one megabyte of plus signs", "+1".repeat(MEGABYTE / 2)],
  ["one megabyte of parentheses", "(1)".repeat(MEGABYTE / 3)],
  ["one megabyte of authorization words", "authorization ".repeat(MEGABYTE / 14)],
];

describe("redactText running time", () => {
  test.each(PATHOLOGICAL_INPUTS)("finishes %s in under one second", (_name, input) => {
    const startedAt = performance.now();

    redactText(input);

    expect(performance.now() - startedAt).toBeLessThan(1000);
  });
});
