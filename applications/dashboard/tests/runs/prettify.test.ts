import { describe, expect, test } from "bun:test";

import { prettifyJson } from "@/runs/prettify";

describe("prettifyJson", () => {
  test("indents valid json", () => {
    expect(prettifyJson('{"a":1,"b":[2]}')).toBe('{\n  "a": 1,\n  "b": [\n    2\n  ]\n}');
  });

  test("returns text that is not json as it is", () => {
    expect(prettifyJson("not { json")).toBe("not { json");
  });
});
