import { describe, expect, test } from "bun:test";

import { parseScorer } from "@hone/loop/judge/scorer";
import type { Scorer } from "@hone/loop/judge/schema";
import {
  replaceInValidScorer,
  VALID_SCORER_CONTENT,
  VALID_SCORER_FILE_NAME,
} from "@tests/helpers/scorer";

function parseValidFileWith(searchText: string, replacement: string): () => Scorer {
  const content = replaceInValidScorer(searchText, replacement);

  return () => parseScorer({ fileName: VALID_SCORER_FILE_NAME, content });
}

describe("parseScorer", () => {
  test("parses a valid file", () => {
    const scorer = parseScorer({ fileName: VALID_SCORER_FILE_NAME, content: VALID_SCORER_CONTENT });

    expect(scorer.fileName).toBe("valid.md");
    expect(scorer.name).toBe("valid");
    expect(scorer.stage).toBe("run");
    expect(scorer.threshold).toBe(0.5);
    expect(scorer.sampleRate).toBe(0.25);
    expect(scorer.labels.map((label) => label.name)).toEqual(["good", "bad"]);
    expect(scorer.rubric).toBe("Judge the run.");
  });

  test("accepts a byte order mark and Windows line endings", () => {
    const content = `\uFEFF${VALID_SCORER_CONTENT.replace(/\n/g, "\r\n")}`;
    const scorer = parseScorer({ fileName: VALID_SCORER_FILE_NAME, content });

    expect(scorer.name).toBe("valid");
    expect(scorer.rubric).toBe("Judge the run.");
  });

  test("rejects a file without front matter", () => {
    expect(() => parseScorer({ fileName: "plain.md", content: "Judge the run." })).toThrow(
      "plain.md: front matter: the file must start with a --- block",
    );
  });

  test("rejects front matter that is not valid YAML", () => {
    expect(parseValidFileWith("name: valid", "name: [valid")).toThrow(
      "valid.md: front matter: invalid YAML",
    );
  });

  test("rejects YAML aliases and names the file", () => {
    expect(
      parseValidFileWith(
        "description: A scorer used in tests.",
        "description: &shared A scorer.\nowner: *shared",
      ),
    ).toThrow("valid.md: front matter: YAML aliases are not allowed");
  });

  test("rejects a description with more than one line", () => {
    expect(
      parseValidFileWith("description: A scorer used in tests.", "description: |\n  one\n  two"),
    ).toThrow("valid.md: description: must be one line");
  });

  test("rejects an unknown key and names it", () => {
    expect(parseValidFileWith("stage: run", "stage: run\nowner: me")).toThrow(
      'valid.md: front matter: Unrecognized key: "owner"',
    );
  });

  test("rejects an unknown key inside a label", () => {
    expect(parseValidFileWith("    score: 1\n", "    score: 1\n    weight: 2\n")).toThrow(
      "valid.md: labels.0: Unrecognized key",
    );
  });

  test("rejects a missing field", () => {
    expect(parseValidFileWith("description: A scorer used in tests.\n", "")).toThrow(
      "valid.md: description:",
    );
  });

  test("rejects a stage other than run", () => {
    expect(parseValidFileWith("stage: run", "stage: step")).toThrow("valid.md: stage:");
  });

  test("rejects a threshold outside 0 to 1", () => {
    expect(parseValidFileWith("threshold: 0.5", "threshold: 1.5")).toThrow("valid.md: threshold:");
  });

  test("rejects a sample rate outside 0 to 1", () => {
    expect(parseValidFileWith("sampleRate: 0.25", "sampleRate: -0.1")).toThrow(
      "valid.md: sampleRate:",
    );
  });

  test("rejects a label score outside 0 to 1", () => {
    expect(parseValidFileWith("    score: 1\n", "    score: 2\n")).toThrow(
      "valid.md: labels.0.score:",
    );
  });

  test("rejects a scorer name that is not lowercase", () => {
    expect(parseValidFileWith("name: valid", "name: Valid Scorer")).toThrow("valid.md: name:");
  });

  test("rejects fewer than two labels", () => {
    const content = `---
name: single
description: One label only.
stage: run
threshold: 0.5
sampleRate: 0.25
labels:
  - name: good
    score: 1
    definition: Good.
    example: A good run.
---

Judge the run.
`;

    expect(() => parseScorer({ fileName: "single.md", content })).toThrow("single.md: labels:");
  });

  test("rejects a label without an example", () => {
    expect(parseValidFileWith("    example: A good run.\n", "")).toThrow(
      "valid.md: labels.0.example:",
    );
  });

  test("rejects a label with an empty definition", () => {
    expect(parseValidFileWith("definition: The run is bad.", 'definition: ""')).toThrow(
      "valid.md: labels.1.definition:",
    );
  });

  test("rejects duplicate label names", () => {
    expect(parseValidFileWith("  - name: bad", "  - name: good")).toThrow(
      'valid.md: labels.1.name: the label name "good" is used twice',
    );
  });

  test("rejects labels where none passes the threshold", () => {
    expect(parseValidFileWith("    score: 1\n", "    score: 0.2\n")).toThrow(
      "valid.md: labels: no label has a score at or above the threshold",
    );
  });

  test("rejects labels where none fails the threshold", () => {
    expect(parseValidFileWith("    score: 0\n", "    score: 0.9\n")).toThrow(
      "valid.md: labels: no label has a score below the threshold",
    );
  });

  test("rejects an empty rubric", () => {
    expect(parseValidFileWith("Judge the run.\n", "   \n")).toThrow(
      "valid.md: body: the rubric after the front matter must not be empty",
    );
  });

  test("rejects an unclosed front matter", () => {
    const content = "---\nname: valid\n";

    expect(() => parseScorer({ fileName: "open.md", content })).toThrow("open.md: front matter:");
  });
});
