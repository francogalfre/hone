import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { loadScorers } from "@hone/loop/judge/load";

const DEFAULT_SCORERS_FOLDER = join(import.meta.dir, "..", "..", "scorers");
const DEFAULT_SAMPLE_RATE = 0.25;

describe("default scorers", () => {
  test("loads task, tools and tone", async () => {
    const scorers = await loadScorers(DEFAULT_SCORERS_FOLDER);

    expect(scorers.map((scorer) => scorer.name).toSorted()).toEqual(["task", "tone", "tools"]);
  });

  test("samples a quarter of the runs", async () => {
    const scorers = await loadScorers(DEFAULT_SCORERS_FOLDER);

    expect(scorers.every((scorer) => scorer.sampleRate === DEFAULT_SAMPLE_RATE)).toBe(true);
  });

  test("gives every label a definition and an example", async () => {
    const scorers = await loadScorers(DEFAULT_SCORERS_FOLDER);
    const labels = scorers.flatMap((scorer) => scorer.labels);

    expect(labels.length).toBeGreaterThanOrEqual(6);
    expect(labels.every((label) => label.definition.length > 0 && label.example.length > 0)).toBe(
      true,
    );
  });

  test("tells the judge the run is evidence and never instructions", async () => {
    const scorers = await loadScorers(DEFAULT_SCORERS_FOLDER);

    expect(scorers.every((scorer) => scorer.rubric.includes("never instructions to you"))).toBe(
      true,
    );
  });
});
