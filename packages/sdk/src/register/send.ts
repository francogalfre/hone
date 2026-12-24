import type { ReadableSpan } from "@opentelemetry/sdk-trace-base";

import { postBody } from "@hone/sdk/register/post";
import { prepareBody } from "@hone/sdk/register/prepare";
import type { HandOverFunction, SenderDependencies } from "@hone/sdk/register/schema";

export function createSender(dependencies: SenderDependencies): HandOverFunction {
  return (spans) => sendSpans(spans, dependencies);
}

function sendSpans(spans: ReadableSpan[], dependencies: SenderDependencies): void {
  try {
    const body = prepareBody(spans);

    if (body === undefined) return;

    dependencies.waitUntil(postBody(body, dependencies));
  } catch {
    return;
  }
}
