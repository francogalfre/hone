import type { FetchFunction, VercelContext } from "@/schemas/vercel";

export const SECRET_TOKEN = "vercel-token-that-must-never-leak";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type RecordedCall = { url: string; init: RequestInit };

export type FakeVercel = { context: VercelContext; calls: RecordedCall[] };

export function jsonResponse(body: JsonValue, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function createFakeVercel(answers: Response[]): FakeVercel {
  const calls: RecordedCall[] = [];
  const remaining = [...answers];
  const fetchFunction: FetchFunction = async (url, init) => {
    calls.push({ url, init });
    const next = remaining.shift();

    if (next === undefined) {
      throw new Error("The fake received more requests than answers.");
    }

    return next;
  };

  return {
    context: { token: SECRET_TOKEN, fetchFunction, timeoutInMilliseconds: 1_000 },
    calls,
  };
}

export function createFailingContext(error: Error, timeoutInMilliseconds = 1_000): VercelContext {
  const fetchFunction: FetchFunction = async () => {
    throw error;
  };

  return { token: SECRET_TOKEN, fetchFunction, timeoutInMilliseconds };
}

const HANGING_FETCH: FetchFunction = (_url, init) =>
  new Promise((_resolve, reject) => {
    init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });

export function createHangingContext(timeoutInMilliseconds: number): VercelContext {
  return { token: SECRET_TOKEN, fetchFunction: HANGING_FETCH, timeoutInMilliseconds };
}
