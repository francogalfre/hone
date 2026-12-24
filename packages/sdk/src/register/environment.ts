import {
  environmentSchema,
  tokenVariableSchema,
  urlVariableSchema,
} from "@hone/sdk/register/schema";
import type { EnvironmentSource, HoneEnvironment } from "@hone/sdk/register/schema";

export function readHoneEnvironment(source: EnvironmentSource): HoneEnvironment | undefined {
  const parsed = environmentSchema.safeParse(source);

  return parsed.success ? parsed.data : undefined;
}

export function listInvalidVariableNames(source: EnvironmentSource): string[] {
  const checks = [
    ["HONE_URL", urlVariableSchema.safeParse(source.HONE_URL).success],
    ["HONE_TOKEN", tokenVariableSchema.safeParse(source.HONE_TOKEN).success],
  ] as const;

  return checks.filter(([, isValid]) => !isValid).map(([name]) => name);
}
