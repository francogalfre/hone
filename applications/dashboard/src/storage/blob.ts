import { readTrace } from "@/storage/read";
import type { TraceStorage } from "@/storage/schema";
import { writeTrace } from "@/storage/write";

export function createBlobStorage(token: string): TraceStorage {
  return {
    saveTrace: (request) => writeTrace(token, request),
    loadTrace: (pathname) => readTrace(token, pathname),
  };
}
