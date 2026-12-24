import type { ZodError } from "zod";

import { environmentSchema, ingestTokenSchema, productionHostSchema } from "@/schemas/environment";
import type { DashboardEnvironment, EnvironmentSource } from "@/schemas/environment";

export function readEnvironment(source: EnvironmentSource): DashboardEnvironment {
  const parsed = environmentSchema.safeParse(source);

  if (parsed.success) {
    return parsed.data;
  }

  throw new Error(describeProblems(parsed.error.issues));
}

function describeProblems(issues: ZodError["issues"]): string {
  const problems = issues.map((issue) => `${String(issue.path[0])} ${issue.message}`);

  return `Invalid environment. ${problems.join("; ")}. See documentation/environment.md.`;
}

export function readHoneUrl(source: EnvironmentSource): string | null {
  const parsed = productionHostSchema.safeParse(source.VERCEL_PROJECT_PRODUCTION_URL);

  if (!parsed.success || parsed.data === undefined) {
    return null;
  }

  return `https://${parsed.data}`;
}

export function readHoneToken(source: EnvironmentSource): string | null {
  const parsed = ingestTokenSchema.safeParse(source.HONE_INGEST_TOKEN);

  return parsed.success ? parsed.data : null;
}
