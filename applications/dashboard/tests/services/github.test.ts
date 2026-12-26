import { describe, expect, test } from "bun:test";

import { exchangeManifestCode } from "@/services/github";

import { CODE, CONVERSION_ANSWER } from "@/../tests/support/github";
import type { RecordedCall } from "@/../tests/support/vercel";

describe("exchangeManifestCode", () => {
  test("posts the code without any credential and returns the parsed app", async () => {
    const calls: RecordedCall[] = [];
    const fetchFunction = async (url: string, init: RequestInit): Promise<Response> => {
      calls.push({ url, init });

      return CONVERSION_ANSWER();
    };

    const credentials = await exchangeManifestCode({
      code: CODE,
      fetchFunction,
      timeoutInMilliseconds: 1_000,
    });

    const headers = new Headers(calls[0]?.init.headers);

    expect(calls[0]?.url).toBe(`https://api.github.com/app-manifests/${CODE}/conversions`);
    expect(calls[0]?.init.method).toBe("POST");
    expect(headers.has("authorization")).toBe(false);
    expect(credentials.appId).toBe(4242);
  });
});
