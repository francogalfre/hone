import type { NearestVector } from "@hone/blood/nearest/schema";

export function findNearestWithReference(
  vectors: Float32Array,
  dimensions: number,
): NearestVector[] {
  const rows = splitRows(vectors, dimensions).map(normalizeRow);

  return rows.map((row, rowIndex) => findBest(rows, row, rowIndex));
}

export function readReferenceSimilarity(
  vectors: Float32Array,
  dimensions: number,
  first: number,
  second: number,
): number {
  const rows = splitRows(vectors, dimensions).map(normalizeRow);

  return dot(readRow(rows, first), readRow(rows, second));
}

function splitRows(vectors: Float32Array, dimensions: number): number[][] {
  const rows: number[][] = [];

  for (let start = 0; start < vectors.length; start += dimensions) {
    rows.push(Array.from(vectors.subarray(start, start + dimensions)));
  }

  return rows;
}

function normalizeRow(row: number[]): number[] {
  const norm = Math.sqrt(dot(row, row));

  return norm > 0 ? row.map((entry) => entry / norm) : row;
}

function dot(first: number[], second: number[]): number {
  return first.reduce((sum, entry, position) => sum + entry * readEntry(second, position), 0);
}

function readEntry(row: number[], position: number): number {
  const entry = row.at(position);

  if (entry === undefined) throw new RangeError("missing entry " + position);

  return entry;
}

function readRow(rows: number[][], position: number): number[] {
  const row = rows.at(position);

  if (row === undefined) throw new RangeError("missing row " + position);

  return row;
}

function findBest(rows: number[][], row: number[], rowIndex: number): NearestVector {
  let best: NearestVector = { nearestIndex: -1, similarity: -2 };

  rows.forEach((other, otherIndex) => {
    const similarity = dot(row, other);

    if (otherIndex !== rowIndex && similarity > best.similarity) {
      best = { nearestIndex: otherIndex, similarity };
    }
  });

  return best;
}
