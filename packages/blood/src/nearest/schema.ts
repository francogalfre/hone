import { z } from "zod";

const WHOLE_MESSAGE = "must be a positive whole number";

export const nearestRequestSchema = z.object({
  vectors: z.instanceof(Float32Array),
  dimensions: z.number().int(WHOLE_MESSAGE).positive(WHOLE_MESSAGE),
});

const functionSchema = z.instanceof(Function);

const allocateSchema = z.custom<AllocateFunction>(
  (candidate) => functionSchema.safeParse(candidate).success,
);
const freeSchema = z.custom<FreeFunction>(
  (candidate) => functionSchema.safeParse(candidate).success,
);
const kernelSchema = z.custom<KernelFunction>(
  (candidate) => functionSchema.safeParse(candidate).success,
);

export const nearestExportsSchema = z.object({
  memory: z.instanceof(WebAssembly.Memory),
  blood_alloc: allocateSchema,
  blood_free: freeSchema,
  nearest_simd: kernelSchema,
});

export type AllocateFunction = (sizeInBytes: number, alignmentInBytes: number) => number;
export type FreeFunction = (pointer: number, sizeInBytes: number) => void;
export type KernelFunction = (
  vectorsPointer: number,
  vectorsLength: number,
  vectorCount: number,
  paddedDimensions: number,
  indexesPointer: number,
  indexesLength: number,
  similaritiesPointer: number,
  similaritiesLength: number,
) => number;

export type NearestRequest = { vectors: Float32Array; dimensions: number };
export type NearestExports = z.infer<typeof nearestExportsSchema>;
export type NearestVector = { nearestIndex: number; similarity: number };

export type NearestBuffers = {
  blockPointer: number;
  blockSizeInBytes: number;
  vectorCount: number;
  paddedDimensions: number;
};

export type NearestBlockRequest = Omit<NearestBuffers, "blockPointer">;

export type NearestLayout = {
  vectorsLength: number;
  indexesPointer: number;
  similaritiesPointer: number;
};
