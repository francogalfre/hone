import type { ZodError } from "zod";

import { environmentSchema } from "@/environment/schema";
import type { DashboardEnvironment, EnvironmentSource } from "@/environment/schema";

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
