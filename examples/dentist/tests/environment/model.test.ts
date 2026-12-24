import { expect, test } from "bun:test";

import { readDentistModelId } from "@hone/dentist/environment/model";
import { MISSING_MODEL_MESSAGE } from "@hone/dentist/environment/text";

test("reads the gateway model id from DENTIST_MODEL", () => {
  expect(readDentistModelId({ DENTIST_MODEL: "anthropic/claude-sonnet-5-5" })).toBe(
    "anthropic/claude-sonnet-5-5",
  );
});

test("names DENTIST_MODEL when it is missing", () => {
  expect(() => readDentistModelId({})).toThrow(MISSING_MODEL_MESSAGE);
});
