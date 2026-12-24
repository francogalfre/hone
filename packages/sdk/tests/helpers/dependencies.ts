import type { EnvironmentSource } from "@hone/sdk/register/schema";
import type { TestDependencies } from "@hone/sdk/tests/helpers/schema";

export const VALID_TOKEN = "t".repeat(40);

export function createTestDependencies(environment: EnvironmentSource): TestDependencies {
  const deliveries: Promise<boolean>[] = [];
  const warnings: string[] = [];

  return {
    deliveries,
    warnings,
    dependencies: {
      environment,
      fetch: (url, init) => fetch(url, init),
      waitUntil: (promise) => void deliveries.push(promise),
      warn: (message) => void warnings.push(message),
    },
  };
}
