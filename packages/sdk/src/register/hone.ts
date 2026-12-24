import { registerTelemetry } from "ai";

import { REGISTERED_SYMBOL_NAME, WARNING_NAME } from "@hone/sdk/register/limits";
import { createHoneIntegration } from "@hone/sdk/register/setup";
import type { HoneDependencies } from "@hone/sdk/register/schema";
import { waitUntilOnVercel } from "@hone/sdk/register/vercel";

export function registerHone(): void {
  const registeredSymbol = Symbol.for(REGISTERED_SYMBOL_NAME);

  if (Object.getOwnPropertyDescriptor(globalThis, registeredSymbol) !== undefined) return;

  Object.defineProperty(globalThis, registeredSymbol, { value: true });

  const integration = createHoneIntegration(readProcessDependencies());

  if (integration !== undefined) registerTelemetry(integration);
}

function readProcessDependencies(): HoneDependencies {
  return {
    environment: process.env,
    fetch: (url, init) => fetch(url, init),
    waitUntil: waitUntilOnVercel,
    warn: (message) => process.emitWarning(message, WARNING_NAME),
  };
}
