import { OpenTelemetry } from "@ai-sdk/otel";

import { listInvalidVariableNames, readHoneEnvironment } from "@hone/sdk/register/environment";
import { EDGE_RUNTIME_NAME } from "@hone/sdk/register/limits";
import { createPrivateTracer } from "@hone/sdk/register/provider";
import type { HoneDependencies } from "@hone/sdk/register/schema";
import { createSender } from "@hone/sdk/register/send";

export function createHoneIntegration(dependencies: HoneDependencies): OpenTelemetry | undefined {
  if (dependencies.environment.NEXT_RUNTIME === EDGE_RUNTIME_NAME) return undefined;

  const honeEnvironment = readHoneEnvironment(dependencies.environment);

  if (honeEnvironment === undefined) {
    warnAboutInvalidVariables(dependencies);

    return undefined;
  }

  const sender = createSender({
    honeEnvironment,
    fetch: dependencies.fetch,
    waitUntil: dependencies.waitUntil,
  });

  return new OpenTelemetry({ tracer: createPrivateTracer(sender), runtimeContext: true });
}

function warnAboutInvalidVariables(dependencies: HoneDependencies): void {
  const names = listInvalidVariableNames(dependencies.environment).join(", ");

  dependencies.warn(
    `Hone is disabled and no run will be recorded. Missing or invalid environment variables: ${names}.`,
  );
}
