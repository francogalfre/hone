import { FLOAT_BYTES, WASM_ALIGNMENT_IN_BYTES } from "@hone/blood/nearest/limits";
import type {
  NearestBlockRequest,
  NearestBuffers,
  NearestExports,
  NearestLayout,
} from "@hone/blood/nearest/schema";

export function allocateBlock(
  nearest: NearestExports,
  buffers: NearestBlockRequest,
): NearestBuffers {
  const blockPointer = nearest.blood_alloc(buffers.blockSizeInBytes, WASM_ALIGNMENT_IN_BYTES) >>> 0;

  if (blockPointer === 0) throw new Error("the nearest module is out of memory");

  return { ...buffers, blockPointer };
}

export function releaseBlock(nearest: NearestExports, buffers: NearestBuffers): void {
  nearest.blood_free(buffers.blockPointer, buffers.blockSizeInBytes);
}

export function readBlockSize(vectorCount: number, paddedDimensions: number): number {
  return (vectorCount * paddedDimensions + 2 * vectorCount) * FLOAT_BYTES;
}

export function readLayout(buffers: NearestBuffers): NearestLayout {
  const vectorsLength = buffers.vectorCount * buffers.paddedDimensions;
  const indexesPointer = buffers.blockPointer + vectorsLength * FLOAT_BYTES;
  const similaritiesPointer = indexesPointer + buffers.vectorCount * FLOAT_BYTES;

  return { vectorsLength, indexesPointer, similaritiesPointer };
}
