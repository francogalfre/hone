import { describe, expect, test } from "bun:test";

import { parseScorer } from "@hone/loop/judge/scorer";
import {
  replaceInValidScorer,
  VALID_SCORER_CONTENT,
  VALID_SCORER_FILE_NAME,
} from "@tests/helpers/scorer";

const HEXADECIMAL_PATTERN = /^[0-9a-f]{16}$/;

function versionOf(content: string): string {
  return parseScorer({ fileName: VALID_SCORER_FILE_NAME, content }).version;
}

describe("scorer version", () => {
  test("is a short hexadecimal hash", () => {
    expect(versionOf(VALID_SCORER_CONTENT)).toMatch(HEXADECIMAL_PATTERN);
  });

  test("ignores line endings, a byte order mark and the file name", () => {
    const windowsContent = `\uFEFF${VALID_SCORER_CONTENT.replace(/\n/g, "\r\n")}`;
    const renamed = parseScorer({ fileName: "other.md", content: windowsContent });

    expect(renamed.version).toBe(versionOf(VALID_SCORER_CONTENT));
  });

  test("ignores the sample rate", () => {
    const content = replaceInValidScorer("sampleRate: 0.25", "sampleRate: 1");

    expect(versionOf(content)).toBe(versionOf(VALID_SCORER_CONTENT));
  });

  test("changes with the rubric", () => {
    const content = replaceInValidScorer("Judge the run.", "Judge the run harder.");

    expect(versionOf(content)).not.toBe(versionOf(VALID_SCORER_CONTENT));
  });

  test("changes with the threshold", () => {
    const content = replaceInValidScorer("threshold: 0.5", "threshold: 0.7");

    expect(versionOf(content)).not.toBe(versionOf(VALID_SCORER_CONTENT));
  });

  test("changes with a label definition", () => {
    const content = replaceInValidScorer("The run is good.", "The run is great.");

    expect(versionOf(content)).not.toBe(versionOf(VALID_SCORER_CONTENT));
  });
});
