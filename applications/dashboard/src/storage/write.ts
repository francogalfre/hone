import { BlobNotFoundError, head, put } from "@vercel/blob";

import { TRACE_ACCESS, TRACE_CONTENT_TYPE } from "@/storage/limits";
import type { SaveTraceRequest } from "@/storage/schema";

export async function writeTrace(token: string, request: SaveTraceRequest): Promise<void> {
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
