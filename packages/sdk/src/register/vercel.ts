import { activeRequestSchema, requestContextSchema } from "@hone/sdk/register/schema";
import { REQUEST_CONTEXT_SYMBOL_NAME } from "@hone/sdk/register/limits";

export function waitUntilOnVercel(promise: Promise<boolean>): void {
  const holder = Object.getOwnPropertyDescriptor(
    globalThis,
    Symbol.for(REQUEST_CONTEXT_SYMBOL_NAME),
  );
  const requestContext = requestContextSchema.safeParse(
    holder?.get?.call(globalThis) ?? holder?.value,
  );

  if (!requestContext.success) return;

  const activeRequest = activeRequestSchema.safeParse(requestContext.data.get());

  if (activeRequest.success) activeRequest.data.waitUntil(promise);
}
