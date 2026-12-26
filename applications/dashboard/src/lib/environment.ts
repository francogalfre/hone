import type { ZodError } from "zod";

import {
  DEFAULT_JUDGE_MODEL,
  cronSecretSchema,
  environmentSchema,
  ingestTokenSchema,
  judgeModelSchema,
  productionHostSchema,
  setupEnvironmentSchema,
} from "@/schemas/environment";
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

export function readWebhookSecret(source: EnvironmentSource): string | null {
  const parsed = setupEnvironmentSchema.safeParse(source);

  return parsed.success ? (parsed.data.GITHUB_WEBHOOK_SECRET ?? null) : null;
}

export function readOwnProjectId(source: EnvironmentSource): string | null {
  const parsed = setupEnvironmentSchema.safeParse(source);

  return parsed.success ? (parsed.data.VERCEL_PROJECT_ID ?? null) : null;
}

export function hasGithubCredentials(source: EnvironmentSource): boolean {
  const parsed = setupEnvironmentSchema.safeParse(source);

  if (!parsed.success) {
    return false;
  }

  const { GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_WEBHOOK_SECRET } = parsed.data;

  return [GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_WEBHOOK_SECRET].every(
    (credential) => credential !== undefined,
  );
}

export function readCronSecret(source: EnvironmentSource): string | null {
  const parsed = cronSecretSchema.safeParse(source.CRON_SECRET);

  return parsed.success ? parsed.data : null;
}

export function readJudgeModel(source: EnvironmentSource): string {
  const parsed = judgeModelSchema.safeParse(source.HONE_JUDGE_MODEL);

  return parsed.success ? parsed.data : DEFAULT_JUDGE_MODEL;
}
