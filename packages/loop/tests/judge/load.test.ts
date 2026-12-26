import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { loadScorers } from "@hone/loop/judge/load";
import { replaceInValidScorer, VALID_SCORER_CONTENT } from "@tests/helpers/scorer";

let folder = "";

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "hone-scorers-"));
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

async function writeScorerFile(fileName: string, content: string): Promise<void> {
  await writeFile(join(folder, fileName), content);
}

describe("loadScorers", () => {
  test("loads the markdown files in a stable order", async () => {
    await writeScorerFile("b.md", replaceInValidScorer("name: valid", "name: second"));
    await writeScorerFile("a.md", replaceInValidScorer("name: valid", "name: first"));
    await writeScorerFile("notes.txt", "not a scorer");

    const scorers = await loadScorers(folder);

    expect(scorers.map((scorer) => scorer.fileName)).toEqual(["a.md", "b.md"]);
    expect(scorers.map((scorer) => scorer.name)).toEqual(["first", "second"]);
  });

  test("rejects an empty folder", async () => {
    await writeScorerFile("notes.txt", "not a scorer");

    await expect(loadScorers(folder)).rejects.toThrow("no scorer files found");
  });

  test("rejects two files with the same scorer name", async () => {
    await writeScorerFile("a.md", VALID_SCORER_CONTENT);
    await writeScorerFile("b.md", VALID_SCORER_CONTENT);

    await expect(loadScorers(folder)).rejects.toThrow(
      'b.md: name: the scorer name "valid" is already used by a.md',
    );
  });

  test("names the file that is invalid", async () => {
    await writeScorerFile("a.md", VALID_SCORER_CONTENT);
    await writeScorerFile("broken.md", replaceInValidScorer("stage: run", "stage: step"));

    await expect(loadScorers(folder)).rejects.toThrow("broken.md: stage:");
  });
});
