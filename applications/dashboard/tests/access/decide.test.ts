import { describe, expect, test } from "bun:test";

import { decideAccess } from "@/access/decide";
import type { AccessDecision } from "@/access/schema";

const PASSWORD = "correct horse battery";

function encodeBasic(userName: string, password: string): string {
  return `Basic ${Buffer.from(`${userName}:${password}`).toString("base64")}`;
}

function decideWithPassword(
  pathname: string,
  authorizationHeader: string | null,
  password: string | undefined,
): AccessDecision {
  return decideAccess({ pathname, authorizationHeader, password });
}

function decide(pathname: string, authorizationHeader: string | null): AccessDecision {
  return decideWithPassword(pathname, authorizationHeader, PASSWORD);
}

describe("decideAccess", () => {
  test("allows the right password with any user name", () => {
    expect(decide("/", encodeBasic("anyone", PASSWORD))).toBe("allowed");
    expect(decide("/", encodeBasic("", PASSWORD))).toBe("allowed");
  });

  test("allows a password that contains colons", () => {
    const password = "pass:word:with:colons";

    expect(decideWithPassword("/", encodeBasic("me", password), password)).toBe("allowed");
  });

  test("asks for a password when the header is missing", () => {
    expect(decide("/", null)).toBe("unauthorized");
  });

  test("rejects a wrong password", () => {
    expect(decide("/", encodeBasic("me", "wrong password!!"))).toBe("unauthorized");
    expect(decide("/", encodeBasic("me", `${PASSWORD}x`))).toBe("unauthorized");
    expect(decide("/", encodeBasic("me", ""))).toBe("unauthorized");
  });

  test("rejects malformed headers", () => {
    expect(decide("/", "Basic")).toBe("unauthorized");
    expect(decide("/", "Basic !!!")).toBe("unauthorized");
    expect(decide("/", `Basic ${Buffer.from("nocolon").toString("base64")}`)).toBe("unauthorized");
    expect(decide("/", `Bearer ${PASSWORD}`)).toBe("unauthorized");
    expect(decide("/", PASSWORD)).toBe("unauthorized");
  });

  test("fails closed when the password is missing or too short", () => {
    expect(decideWithPassword("/", encodeBasic("me", "x"), undefined)).toBe("unavailable");
    expect(decideWithPassword("/", encodeBasic("me", "short"), "short")).toBe("unavailable");
    expect(decideWithPassword("/", encodeBasic("me", ""), "")).toBe("unavailable");
  });

  test("keeps the open paths open, even without a password configured", () => {
    for (const pathname of ["/api/ingest", "/api/health"]) {
      expect(decide(pathname, null)).toBe("allowed");
      expect(decideWithPassword(pathname, null, undefined)).toBe("allowed");
    }
  });

  test("allows static assets and the favicon", () => {
    expect(decide("/_next/static/chunks/app.js", null)).toBe("allowed");
    expect(decide("/favicon.ico", null)).toBe("allowed");
  });

  test("does not open anything through look alike paths", () => {
    const tricks = [
      "/api/ingestx",
      "/api/ingest/",
      "/api/ingest/extra",
      "/api/ingest/../",
      "/api/ingest%2F",
      "/api/ingest%00",
      "/api/%69ngest",
      "/api%2Fingest",
      "/API/INGEST",
      "/api/health/",
      "/api/healthz",
      "//api/ingest",
      "/_next/static/%2e%2e/secret",
      "/_next/static/../../connect",
      "/_next/staticx",
      "/_next/image",
    ];

    for (const pathname of tricks) {
      expect(decide(pathname, null)).toBe("unauthorized");
    }
  });
});
