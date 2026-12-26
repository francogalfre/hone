import { z } from "zod";

export const INGEST_TOKEN_MINIMUM_LENGTH = 32;
export const PASSWORD_MINIMUM_LENGTH = 12;
export const CRON_SECRET_MINIMUM_LENGTH = 16;
export const DEFAULT_JUDGE_MODEL = "anthropic/claude-haiku-5.5";
export const PRODUCTION_HOST_PATTERN = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d{1,5})?$/i;

const requiredTextSchema = z.string("is missing").min(1, "is empty");

export const ingestTokenSchema = z
  .string("is missing")
  .min(INGEST_TOKEN_MINIMUM_LENGTH, `must have at least ${INGEST_TOKEN_MINIMUM_LENGTH} characters`);

export const passwordSchema = z
  .string("is missing")
  .min(PASSWORD_MINIMUM_LENGTH, `must have at least ${PASSWORD_MINIMUM_LENGTH} characters`);

export const cronSecretSchema = z
  .string("is missing")
  .min(CRON_SECRET_MINIMUM_LENGTH, `must have at least ${CRON_SECRET_MINIMUM_LENGTH} characters`);

export const judgeModelSchema = z.string("must be text").min(1, "is empty");

export const productionHostSchema = z
  .string("must be text")
  .regex(PRODUCTION_HOST_PATTERN, "must be a host without scheme or path")
  .optional();

const optionalTextSchema = z.string("must be text").min(1, "is empty").optional();

const setupVariables = {
  GITHUB_APP_ID: optionalTextSchema,
  GITHUB_APP_PRIVATE_KEY: optionalTextSchema,
  GITHUB_WEBHOOK_SECRET: optionalTextSchema,
  VERCEL_PROJECT_ID: optionalTextSchema,
};

export const setupEnvironmentSchema = z.object(setupVariables);

export const environmentSchema = z
  .object({
    ...setupVariables,
    DATABASE_URL: requiredTextSchema,
    BLOB_READ_WRITE_TOKEN: requiredTextSchema,
    HONE_INGEST_TOKEN: ingestTokenSchema,
    HONE_PASSWORD: passwordSchema,
    VERCEL_PROJECT_PRODUCTION_URL: productionHostSchema,
  })
  .transform((parsed) => ({
    databaseUrl: parsed.DATABASE_URL,
    blobReadWriteToken: parsed.BLOB_READ_WRITE_TOKEN,
    ingestToken: parsed.HONE_INGEST_TOKEN,
    password: parsed.HONE_PASSWORD,
    productionHost: parsed.VERCEL_PROJECT_PRODUCTION_URL,
    githubAppId: parsed.GITHUB_APP_ID,
    githubAppPrivateKey: parsed.GITHUB_APP_PRIVATE_KEY,
    githubWebhookSecret: parsed.GITHUB_WEBHOOK_SECRET,
    projectId: parsed.VERCEL_PROJECT_ID,
  }));

export type DashboardEnvironment = z.output<typeof environmentSchema>;

export type EnvironmentSource = Readonly<Record<string, string | undefined>>;
