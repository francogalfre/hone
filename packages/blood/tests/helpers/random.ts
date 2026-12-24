const LCG_MULTIPLIER = 1664525;
const LCG_INCREMENT = 1013904223;
const UINT32_RANGE = 4294967296;

export function makeSeededVectors(
  vectorCount: number,
  dimensions: number,
  seed: number,
): Float32Array {
  let state = seed;
  const vectors = new Float32Array(vectorCount * dimensions);

  for (let position = 0; position < vectors.length; position += 1) {
    state = (Math.imul(state, LCG_MULTIPLIER) + LCG_INCREMENT) >>> 0;
    vectors[position] = state / UINT32_RANGE - 0.5;
  }

  return vectors;
}
