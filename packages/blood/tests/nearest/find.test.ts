import { isDeepStrictEqual } from "node:util";

import { describe, expect, test } from "bun:test";

import { findNearestVectors } from "@hone/blood/nearest/find";
import type { NearestVector } from "@hone/blood/nearest/schema";
import { getNearestExports } from "@hone/blood/nearest/instance";
import { makeSeededVectors } from "@hone/blood/tests/helpers/random";
import { expectMatchesReference, readEntry, readIndexes } from "@hone/blood/tests/helpers/compare";

const SIMILARITY_TOLERANCE = 1e-5;
const SIZES: [number, number][] = [
  [2, 3],
  [10, 7],
  [50, 30],
  [64, 17],
  [120, 101],
  [40, 1536],
];

describe("findNearestVectors against the plain reference", () => {
  test.each(SIZES)("matches on %i vectors of %i dimensions", async (vectorCount, dimensions) => {
    const vectors = makeSeededVectors(vectorCount, dimensions, vectorCount * 31 + dimensions);
    const actual = await findNearestVectors({ vectors, dimensions });

    expectMatchesReference(actual, vectors, dimensions);
  });
});

describe("findNearestVectors edge cases", () => {
  test("picks the lowest index on exact ties", async () => {
    const vectors = new Float32Array([1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
    const actual = await findNearestVectors({ vectors, dimensions: 3 });

    expect(readIndexes(actual)).toEqual([1, 2, 1, 1]);
  });

  test("gives similarity one for identical vectors", async () => {
    const vectors = new Float32Array([0.3, 0.4, 0.5, 0.3, 0.4, 0.5, 1, 0, 0]);
    const actual = await findNearestVectors({ vectors, dimensions: 3 });

    expect(readIndexes(actual).slice(0, 2)).toEqual([1, 0]);
    expect(Math.abs(readEntry(actual, 0).similarity - 1)).toBeLessThan(SIMILARITY_TOLERANCE);
  });

  test("scores a zero vector as zero against everything", async () => {
    const vectors = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
    const actual = await findNearestVectors({ vectors, dimensions: 3 });

    expect(readEntry(actual, 0)).toEqual({ nearestIndex: 1, similarity: 0 });
    expect(readEntry(actual, 1).similarity).toBe(0);
  });

  test("normalizes its input, so scaling a vector changes nothing", async () => {
    const vectors = makeSeededVectors(20, 9, 5);
    const scaled = vectors.map((entry, position) => entry * (position < 9 ? 1000 : 1));
    const plain = await findNearestVectors({ vectors, dimensions: 9 });
    const stretched = await findNearestVectors({ vectors: scaled, dimensions: 9 });

    expect(readIndexes(stretched)).toEqual(readIndexes(plain));
  });

  test("does not modify the caller's array", async () => {
    const vectors = new Float32Array([3, 4, 6, 8]);

    await findNearestVectors({ vectors, dimensions: 2 });

    expect(Array.from(vectors)).toEqual([3, 4, 6, 8]);
  });
});

describe("findNearestVectors input validation", () => {
  const INVALID: [string, Float32Array, number][] = [
    ["a length that is not a multiple of dimensions", new Float32Array(7), 3],
    ["zero dimensions", new Float32Array(6), 0],
    ["fractional dimensions", new Float32Array(6), 1.5],
    ["a NaN value", new Float32Array([1, 0, Number.NaN, 1]), 2],
    ["an infinite value", new Float32Array([1, 0, Number.POSITIVE_INFINITY, 1]), 2],
    ["no vectors", new Float32Array(0), 2],
    ["a single vector", new Float32Array([1, 2]), 2],
    ["more memory than the cap", new Float32Array(2 * 8_400_000), 8_400_000],
  ];

  test.each(INVALID)("rejects %s", async (_label, vectors, dimensions) => {
    await expect(findNearestVectors({ vectors, dimensions })).rejects.toThrow();
  });
});

describe("findNearestVectors memory and concurrency", () => {
  test("keeps the module memory flat over repeated calls", async () => {
    const vectors = makeSeededVectors(100, 33, 9);
    const first = await findNearestVectors({ vectors, dimensions: 33 });
    const sizeAfterFirstCall = getNearestExports().memory.buffer.byteLength;
    const repeated = await Promise.all(
      Array.from({ length: 300 }, () => findNearestVectors({ vectors, dimensions: 33 })),
    );

    expect(repeated.every((entries) => isDeepStrictEqual(entries, first))).toBe(true);
    expect(getNearestExports().memory.buffer.byteLength).toBe(sizeAfterFirstCall);
  });

  test("keeps concurrent calls independent", async () => {
    const together = await Promise.all(MIXED_SIZES.map(findForSize));
    const alone = await Promise.all(MIXED_SIZES.map(findForSize));

    expect(together).toEqual(alone);
    expect(readIndexes(readList(together, 0))).toHaveLength(30);
  });
});

const MIXED_SIZES: [number, number][] = [
  [30, 5],
  [45, 12],
  [12, 40],
  [60, 3],
];

function findForSize([vectorCount, dimensions]: [number, number]): Promise<NearestVector[]> {
  const vectors = makeSeededVectors(vectorCount, dimensions, vectorCount);

  return findNearestVectors({ vectors, dimensions });
}

function readList(lists: NearestVector[][], position: number): NearestVector[] {
  const list = lists.at(position);

  if (list === undefined) throw new RangeError("missing list " + position);

  return list;
}
