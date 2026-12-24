import { describe, expect, test } from "bun:test";

import { loadBatch } from "@hone/sdk/tests/fixtures/load";
import { redactBatch } from "@hone/sdk/redact/batch";
import { flattenSpans } from "@hone/sdk/trace/spans";
import { mapSpans } from "@hone/sdk/wire/map";
import { spanBatchSchema } from "@hone/sdk/wire/schema";
import type { Attribute, SpanBatch } from "@hone/sdk/wire/schema";

function batchWithAttributes(attributes: Attribute[]): SpanBatch {
  return {
    resourceSpans: [
      {
        scopeSpans: [
          {
            spans: [
              {
                traceId: "0af7651916cd43dd8448eb211c80319c",
                spanId: "b7ad6b7169203331",
                name: "execute_tool lookup",
                startTimeUnixNano: "1798130347670000000",
                endTimeUnixNano: "1798130347672000000",
                attributes,
                events: [],
              },
            ],
          },
        ],
      },
    ],
  };
}

function stringAttribute(key: string, stringValue: string): Attribute {
  return { key, value: { stringValue } };
}

function readFirstAttributeText(batch: SpanBatch): string | undefined {
  return flattenSpans(batch)[0]?.attributes[0]?.value.stringValue;
}

describe("redactBatch", () => {
  test("redacts the leaves of a json attribute and keeps the json valid", () => {
    const original = JSON.stringify({
      note: "mail a@b.com",
      nested: [{ card: "4111 1111 1111 1111" }],
    });
    const redacted = redactBatch(
      batchWithAttributes([stringAttribute("gen_ai.tool.call.arguments", original)]),
    );

    expect(JSON.parse(readFirstAttributeText(redacted) ?? "")).toEqual({
      note: "mail [email]",
      nested: [{ card: "[card]" }],
    });
  });

  test.each([
    "authorization",
    "Cookie",
    "set-cookie",
    "password",
    "api_key",
    "apiKey",
    "x-api-key",
    "secret",
    "access_token",
    "refresh_token",
  ])("replaces the value under the key %s", (key) => {
    const original = JSON.stringify({ [key]: "plain value", other: "kept" });
    const redacted = redactBatch(batchWithAttributes([stringAttribute("headers", original)]));

    expect(JSON.parse(readFirstAttributeText(redacted) ?? "")).toEqual({
      [key]: "[secret]",
      other: "kept",
    });
  });

  test("replaces an object under a secret key whatever its shape", () => {
    const original = JSON.stringify({ headers: { authorization: { scheme: "x", value: ["y"] } } });
    const redacted = redactBatch(batchWithAttributes([stringAttribute("headers", original)]));

    expect(JSON.parse(readFirstAttributeText(redacted) ?? "")).toEqual({
      headers: { authorization: "[secret]" },
    });
  });

  test("never redacts numeric json values, booleans or null", () => {
    const original =
      '{"epoch":1798130347670000,"card":4111111111111111,"ok":true,"none":null,"list":[1,2.5]}';
    const redacted = redactBatch(batchWithAttributes([stringAttribute("result", original)]));

    expect(JSON.parse(readFirstAttributeText(redacted) ?? "")).toEqual(JSON.parse(original));
  });

  test("redacts a string attribute that looks like json but is truncated", () => {
    const redacted = redactBatch(
      batchWithAttributes([stringAttribute("input", '{"mail":"a@b.com"')]),
    );

    expect(readFirstAttributeText(redacted)).toBe('{"mail":"[email]"');
  });

  test("redacts a card that parses as a json number only when it is text", () => {
    const redacted = redactBatch(
      batchWithAttributes([stringAttribute("input", "4111111111111111")]),
    );

    expect(readFirstAttributeText(redacted)).toBe("[card]");
  });

  test("replaces the whole value of an attribute named after a secret", () => {
    const redacted = redactBatch(
      batchWithAttributes([stringAttribute("http.request.header.authorization", "anything")]),
    );

    expect(readFirstAttributeText(redacted)).toBe("[secret]");
  });

  test("redacts strings inside array attributes", () => {
    const redacted = redactBatch(
      batchWithAttributes([
        { key: "tags", value: { arrayValue: { values: [{ stringValue: "a@b.com" }] } } },
      ]),
    );

    expect(flattenSpans(redacted)[0]?.attributes[0]?.value.arrayValue?.values[0]?.stringValue).toBe(
      "[email]",
    );
  });

  test("redacts the status message and the event attributes and drops the stack trace", () => {
    const batch = mapSpans(batchWithAttributes([]), (span) => ({
      ...span,
      status: { code: 2, message: "failed for a@b.com" },
      events: [
        {
          name: "exception",
          attributes: [
            stringAttribute("exception.message", "bad token sk-abcdefghijklmnopqrstuvwxyz"),
            stringAttribute("exception.stacktrace", "Error at /home/user/app.ts"),
          ],
        },
      ],
    }));
    const span = flattenSpans(redactBatch(batch))[0];

    expect(span?.status?.message).toBe("failed for [email]");
    expect(span?.events[0]?.attributes).toEqual([
      stringAttribute("exception.message", "bad token [secret]"),
    ]);
  });

  test("leaves identifiers, timestamps and numeric attributes untouched", async () => {
    const batch = await loadBatch("completed");
    const redacted = redactBatch(batch);

    expect(
      flattenSpans(redacted).map((span) => [span.traceId, span.spanId, span.startTimeUnixNano]),
    ).toEqual(
      flattenSpans(batch).map((span) => [span.traceId, span.spanId, span.startTimeUnixNano]),
    );
    expect(spanBatchSchema.safeParse(redacted).success).toBe(true);
  });

  test("keeps a recorded run unchanged when it holds nothing sensitive", async () => {
    const batch = await loadBatch("tool");
    const redacted = redactBatch(batch);
    const withoutStacktraces = mapSpans(batch, (span) => ({
      ...span,
      events: span.events.map((event) => ({
        ...event,
        attributes: event.attributes.filter(
          (attribute) => attribute.key !== "exception.stacktrace",
        ),
      })),
    }));

    expect(JSON.parse(JSON.stringify(redacted))).toEqual(
      JSON.parse(JSON.stringify(withoutStacktraces)),
    );
  });

  test("does not recurse forever on deeply nested json", () => {
    const deepJson = "[".repeat(5000) + "]".repeat(5000);
    const redacted = redactBatch(batchWithAttributes([stringAttribute("input", deepJson)]));

    expect(readFirstAttributeText(redacted)).toContain("[secret]");
  });
});
