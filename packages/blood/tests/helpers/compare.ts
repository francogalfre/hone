import { expect } from "bun:test";

import type { NearestVector } from "@hone/blood/nearest/schema";
import {
  findNearestWithReference,
  readReferenceSimilarity,
} from "@hone/blood/tests/helpers/reference";

const SIMILARITY_TOLERANCE = 1e-5;

export function expectMatchesReference(
  actual: NearestVector[],
  vectors: Float32Array,
  dimensions: number,
): void {
  const expected = findNearestWithReference(vectors, dimensions);

  expect(actual).toHaveLength(expected.length);

  for (const [row, reference] of expected.entries()) {
    const entry = readEntry(actual, row);
    const chosen = readReferenceSimilarity(vectors, dimensions, row, entry.nearestIndex);

    expect(Math.abs(entry.similarity - reference.similarity)).toBeLessThan(SIMILARITY_TOLERANCE);
    expect(Math.abs(chosen - reference.similarity)).toBeLessThan(SIMILARITY_TOLERANCE);
  }
}

export function readEntry(entries: NearestVector[], position: number): NearestVector {
  const entry = entries.at(position);

  if (entry === undefined) throw new RangeError("missing result " + position);

  return entry;
}

export function readIndexes(entries: NearestVector[]): number[] {
  return entries.map((entry) => entry.nearestIndex);
}
