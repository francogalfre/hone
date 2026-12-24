import type { z } from "zod";

import { VercelRequestError } from "@/vercel/errors";
import {
  INVALID_ANSWER_MESSAGE,
  NETWORK_MESSAGE,
  RATE_LIMITED_MESSAGE,
  TIMEOUT_MESSAGE,
  TOKEN_FORBIDDEN_MESSAGE,
  TOKEN_REJECTED_MESSAGE,
  describeUnexpectedStatus,
} from "@/vercel/messages";
import { VERCEL_API_ORIGIN } from "@/vercel/limits";
import type { VercelContext } from "@/vercel/schema";

const TIMEOUT_ERROR_NAME = "TimeoutError";

export async function requestVercel<Schema extends z.ZodType>(
  context: VercelContext,
  path: string,
  init: RequestInit,
  schema: Schema,
): Promise<z.output<Schema>> {
  const response = await sendRequest(context, path, init);

  if (!response.ok) {
    throw new VercelRequestError(describeFailedStatus(response.status));
  }

  return readAnswer(response, schema);
}

async function sendRequest(
  context: VercelContext,
  path: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await context.fetchFunction(`${VERCEL_API_ORIGIN}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${context.token}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(context.timeoutInMilliseconds),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === TIMEOUT_ERROR_NAME;

    throw new VercelRequestError(isTimeout ? TIMEOUT_MESSAGE : NETWORK_MESSAGE);
  }
}

async function readAnswer<Schema extends z.ZodType>(
  response: Response,
  schema: Schema,
): Promise<z.output<Schema>> {
  const parsed = schema.safeParse(await readJson(response));

  if (!parsed.success) {
    throw new VercelRequestError(INVALID_ANSWER_MESSAGE);
  }

  return parsed.data;
}

async function readJson(response: Response): Promise<ReturnType<typeof JSON.parse>> {
  try {
    return await response.json();
  } catch {
    throw new VercelRequestError(INVALID_ANSWER_MESSAGE);
  }
}

function describeFailedStatus(status: number): string {
  if (status === 401) {
    return TOKEN_REJECTED_MESSAGE;
  }

  if (status === 403) {
    return TOKEN_FORBIDDEN_MESSAGE;
  }

  if (status === 429) {
    return RATE_LIMITED_MESSAGE;
  }

  return describeUnexpectedStatus(status);
}
