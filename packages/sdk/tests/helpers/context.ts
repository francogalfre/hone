import { AsyncLocalStorage } from "node:async_hooks";

import { ROOT_CONTEXT, context } from "@opentelemetry/api";

import type { Context, ContextManager } from "@opentelemetry/api";

export function installAsyncContextManager(): void {
  const storage = new AsyncLocalStorage<Context>();
  const contextManager: ContextManager = {
    active: () => storage.getStore() ?? ROOT_CONTEXT,
    with: (activeContext, callback, thisArgument, ...argumentsList) =>
      storage.run(activeContext, () => callback.call(thisArgument, ...argumentsList)),
    bind: (_activeContext, target) => target,
    enable: () => contextManager,
    disable: () => contextManager,
  };

  context.setGlobalContextManager(contextManager);
}
