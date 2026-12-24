import { describe, expect, test } from "bun:test";

import { handleGithubWebhook } from "@/controllers/webhook";
import { computeSignature, MAXIMUM_WEBHOOK_SIZE_IN_BYTES } from "@/lib/webhook";

const SECRET = "webhook-secret-for-tests";
const BODY = new TextEncoder().encode('{"action":"opened"}');
const BYTE_ORDER_MARK = [0xef, 0xbb, 0xbf];
const NOT_UTF8 = new Uint8Array([0x7b, 0xff, 0xfe, 0xc3, 0x28, 0x7d]);

function deliver(body: Uint8Array, signature: string | null): Request {
  const headers = new Headers();

  if (signature !== null) {
    headers.set("x-hub-signature-256", signature);
  }

  return new Request("http://localhost/api/github", {
    method: "POST",
    headers,
    body: new Uint8Array(body).buffer,
  });
}

function sign(body: Uint8Array, secret: string = SECRET): string {
  return computeSignature(body, secret);
}

describe("handleGithubWebhook", () => {
  test("matches the signature example in GitHub's documentation", () => {
    const payload = new TextEncoder().encode("Hello, World!");

    expect(computeSignature(payload, "It's a Secret to Everybody")).toBe(
      "sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17",
    );
  });

  test("answers 204 to a valid signature", async () => {
    const response = await handleGithubWebhook(deliver(BODY, sign(BODY)), SECRET);

    expect(response.status).toBe(204);
  });

  test("verifies the raw bytes of a body that is not UTF-8", async () => {
    const response = await handleGithubWebhook(deliver(NOT_UTF8, sign(NOT_UTF8)), SECRET);

    expect(response.status).toBe(204);
  });

  test("verifies the raw bytes of a body that starts with a byte order mark", async () => {
    const body = new Uint8Array([...BYTE_ORDER_MARK, ...BODY]);

    const response = await handleGithubWebhook(deliver(body, sign(body)), SECRET);
    const withoutMark = await handleGithubWebhook(deliver(body, sign(BODY)), SECRET);

    expect(response.status).toBe(204);
    expect(withoutMark.status).toBe(401);
  });

  test.each([
    ["a missing signature", null],
    ["a wrong signature", sign(BODY, "another-secret")],
    ["a signature without the prefix", sign(BODY).slice(7)],
    ["an empty signature", ""],
  ])("answers 401 to %s", async (_name, signature) => {
    const response = await handleGithubWebhook(deliver(BODY, signature), SECRET);

    expect(response.status).toBe(401);
  });

  test("answers 401 when the body was changed after signing", async () => {
    const signature = sign(BODY);
    const changed = new Uint8Array([...BODY, 0x20]);

    const response = await handleGithubWebhook(deliver(changed, signature), SECRET);

    expect(response.status).toBe(401);
  });

  test("answers 503 when the secret is not set", async () => {
    const response = await handleGithubWebhook(deliver(BODY, sign(BODY)), null);

    expect(response.status).toBe(503);
  });

  test("answers 413 to a body over the webhook cap, even when signed", async () => {
    const body = new Uint8Array(MAXIMUM_WEBHOOK_SIZE_IN_BYTES + 1);

    const response = await handleGithubWebhook(deliver(body, sign(body)), SECRET);

    expect(response.status).toBe(413);
  });
});
