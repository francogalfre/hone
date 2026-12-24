import { afterEach, describe, expect, test } from "bun:test";

import { waitUntilOnVercel } from "@hone/sdk/register/vercel";

const REQUEST_CONTEXT = Symbol.for("@vercel/request-context");

function removeRequestContext(): void {
  Reflect.deleteProperty(globalThis, REQUEST_CONTEXT);
}

describe("waitUntilOnVercel", () => {
  afterEach(removeRequestContext);

  test("hands the promise to the waitUntil of the active request", () => {
    const received: Promise<boolean>[] = [];

    Object.defineProperty(globalThis, REQUEST_CONTEXT, {
      configurable: true,
      value: { get: () => ({ waitUntil: (promise: Promise<boolean>) => received.push(promise) }) },
    });

    const promise = Promise.resolve(true);

    waitUntilOnVercel(promise);

    expect(received).toEqual([promise]);
  });

  test("reads a request context defined with a getter and keeps its methods bound", () => {
    const activeRequest = {
      received: new Array<Promise<boolean>>(),
      waitUntil(promise: Promise<boolean>): void {
        this.received.push(promise);
      },
    };

    Object.defineProperty(globalThis, REQUEST_CONTEXT, {
      configurable: true,
      get: () => ({ activeRequest, get: () => activeRequest }),
    });

    const promise = Promise.resolve(true);

    waitUntilOnVercel(promise);

    expect(activeRequest.received).toEqual([promise]);
  });

  test("does nothing outside Vercel", () => {
    expect(() => waitUntilOnVercel(Promise.resolve(true))).not.toThrow();
  });

  test("does nothing when the request context has no active request", () => {
    Object.defineProperty(globalThis, REQUEST_CONTEXT, {
      configurable: true,
      value: { get: () => undefined },
    });

    expect(() => waitUntilOnVercel(Promise.resolve(true))).not.toThrow();
  });
});
