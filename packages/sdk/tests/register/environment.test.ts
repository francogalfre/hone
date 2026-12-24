import { describe, expect, test } from "bun:test";

import { listInvalidVariableNames, readHoneEnvironment } from "@hone/sdk/register/environment";

const VALID_TOKEN = "a".repeat(32);

describe("readHoneEnvironment", () => {
  test("accepts a url and a token of at least 32 characters", () => {
    expect(
      readHoneEnvironment({ HONE_URL: "https://hone.example.com", HONE_TOKEN: VALID_TOKEN }),
    ).toEqual({
      HONE_URL: "https://hone.example.com",
      HONE_TOKEN: VALID_TOKEN,
    });
  });

  test("rejects a token shorter than 32 characters", () => {
    expect(
      readHoneEnvironment({ HONE_URL: "https://hone.example.com", HONE_TOKEN: "short" }),
    ).toBeUndefined();
  });

  test.each(["", "not a url", "ftp://hone.example.com", "javascript:alert(1)"])(
    "rejects the url %p",
    (url) => {
      expect(readHoneEnvironment({ HONE_URL: url, HONE_TOKEN: VALID_TOKEN })).toBeUndefined();
    },
  );

  test("rejects an empty environment", () => {
    expect(readHoneEnvironment({})).toBeUndefined();
  });
});

describe("listInvalidVariableNames", () => {
  test("names both variables when both are missing", () => {
    expect(listInvalidVariableNames({})).toEqual(["HONE_URL", "HONE_TOKEN"]);
  });

  test("names only the token when the url is valid", () => {
    expect(
      listInvalidVariableNames({ HONE_URL: "https://hone.example.com", HONE_TOKEN: "x" }),
    ).toEqual(["HONE_TOKEN"]);
  });

  test("names nothing when both are valid", () => {
    expect(
      listInvalidVariableNames({ HONE_URL: "http://localhost:3000", HONE_TOKEN: VALID_TOKEN }),
    ).toEqual([]);
  });
});
