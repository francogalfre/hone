import { BlobNotFoundError, get, head, put } from "@vercel/blob";

import { spanBatchSchema } from "@hone/sdk/wire/schema";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import type { SaveTraceRequest, TraceStorage } from "@/schemas/runs";

const TRACE_FOLDER = "traces";
const TRACE_EXTENSION = ".json";
const TRACE_CONTENT_TYPE = "application/json";
const TRACE_ACCESS = "private";

export function buildTracePathname(runId: string): string {
  return `${TRACE_FOLDER}/${runId}${TRACE_EXTENSION}`;
}

export function createBlobStorage(token: string): TraceStorage {
  return {
    saveTrace: (request) => writeTrace(token, request),
    loadTrace: (pathname) => readTrace(token, pathname),
  };
}

async function readTrace(token: string, pathname: string): Promise<SpanBatch | undefined> {
  const found = await get(pathname, { access: TRACE_ACCESS, useCache: false, token });

  if (found === null || found.stream === null) {
    return undefined;
  }

  const content = await new Response(found.stream).json();

  return spanBatchSchema.parse(content);
}

async function writeTrace(token: string, request: SaveTraceRequest): Promise<void> {
  try {
    await put(request.pathname, JSON.stringify(request.batch), {
      access: TRACE_ACCESS,
      contentType: TRACE_CONTENT_TYPE,
      addRandomSuffix: false,
      allowOverwrite: false,
      token,
    });
  } catch (error) {
    if (await isTraceStored(token, request.pathname)) {
      return;
    }

    throw error;
  }
}

async function isTraceStored(token: string, pathname: string): Promise<boolean> {
  try {
    await head(pathname, { token });

    return true;
  } catch (error) {
    if (error instanceof BlobNotFoundError) {
      return false;
    }

    throw error;
  }
}
