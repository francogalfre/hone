import { describe, expect, test } from "bun:test";

import {
  hasGithubCredentials,
  readCronSecret,
  readEnvironment,
  readJudgeModel,
  readOwnProjectId,
  readWebhookSecret,
} from "@/lib/environment";
import type { EnvironmentSource } from "@/schemas/environment";

const VALID_SOURCE: EnvironmentSource = {
  DATABASE_URL: "postgres://user:secret-database-password@host/db",
  BLOB_READ_WRITE_TOKEN: "blob-token-value",
  HONE_INGEST_TOKEN: "i".repeat(32),
  HONE_PASSWORD: "correct horse battery",
  VERCEL_PROJECT_PRODUCTION_URL: "hone.example.vercel.app",
};

function readMessage(source: EnvironmentSource): string {
  try {
    readEnvironment(source);
  } catch (error) {
    return error instanceof Error ? error.message : "";
  }

  return "";
}

describe("readEnvironment", () => {
  test("returns typed values for a valid environment", () => {
    const environment = readEnvironment(VALID_SOURCE);

    expect(environment.databaseUrl).toBe("postgres://user:secret-database-password@host/db");
    expect(environment.productionHost).toBe("hone.example.vercel.app");
  });

  test("accepts a missing production host", () => {
    const environment = readEnvironment({
      ...VALID_SOURCE,
      VERCEL_PROJECT_PRODUCTION_URL: undefined,
    });

    expect(environment.productionHost).toBeUndefined();
  });

  test("names a missing variable", () => {
    const message = readMessage({ ...VALID_SOURCE, DATABASE_URL: undefined });

    expect(message).toContain("DATABASE_URL is missing");
  });

  test("rejects a short ingest token and a short password", () => {
    const message = readMessage({
      ...VALID_SOURCE,
      HONE_INGEST_TOKEN: "short",
      HONE_PASSWORD: "short",
    });

    expect(message).toContain("HONE_INGEST_TOKEN must have at least 32 characters");
    expect(message).toContain("HONE_PASSWORD must have at least 12 characters");
  });

  test("rejects a production host with a scheme", () => {
    const message = readMessage({
      ...VALID_SOURCE,
      VERCEL_PROJECT_PRODUCTION_URL: "https://hone.vercel.app",
    });

    expect(message).toContain(
      "VERCEL_PROJECT_PRODUCTION_URL must be a host without scheme or path",
    );
  });

  test("names every problem at once", () => {
    const message = readMessage({});

    for (const name of [
      "DATABASE_URL",
      "BLOB_READ_WRITE_TOKEN",
      "HONE_INGEST_TOKEN",
      "HONE_PASSWORD",
    ]) {
      expect(message).toContain(name);
    }
  });

  test("never prints a value", () => {
    const message = readMessage({
      ...VALID_SOURCE,
      HONE_PASSWORD: "tiny-secret",
      HONE_INGEST_TOKEN: "short-secret-token",
      VERCEL_PROJECT_PRODUCTION_URL: "https://leaky.example.com/path",
    });

    for (const leaked of [
      "tiny-secret",
      "short-secret-token",
      "leaky.example.com",
      "secret-database-password",
    ]) {
      expect(message).not.toContain(leaked);
    }
  });
});

describe("GitHub App variables", () => {
  test("stay optional so the dashboard works before the setup", () => {
    const environment = readEnvironment(VALID_SOURCE);

    expect(environment.githubAppId).toBeUndefined();
    expect(environment.githubWebhookSecret).toBeUndefined();
    expect(hasGithubCredentials(VALID_SOURCE)).toBe(false);
  });

  test("count as set only when all three exist", () => {
    const partial = { GITHUB_APP_ID: "1", GITHUB_WEBHOOK_SECRET: "secret" };

    expect(hasGithubCredentials(partial)).toBe(false);
    expect(hasGithubCredentials({ ...partial, GITHUB_APP_PRIVATE_KEY: "key" })).toBe(true);
  });

  test("read the webhook secret, and nothing when it is empty", () => {
    expect(readWebhookSecret({ GITHUB_WEBHOOK_SECRET: "secret" })).toBe("secret");
    expect(readWebhookSecret({ GITHUB_WEBHOOK_SECRET: "" })).toBeNull();
    expect(readWebhookSecret({})).toBeNull();
  });
});

describe("readOwnProjectId", () => {
  test("reads the project id and nothing when it is missing or empty", () => {
    expect(readOwnProjectId({ VERCEL_PROJECT_ID: "prj_1" })).toBe("prj_1");
    expect(readOwnProjectId({ VERCEL_PROJECT_ID: "" })).toBeNull();
    expect(readOwnProjectId({})).toBeNull();
  });
});

describe("readCronSecret", () => {
  test("returns the secret when it has at least 16 characters", () => {
    expect(readCronSecret({ CRON_SECRET: "c".repeat(16) })).toBe("c".repeat(16));
  });

  test("returns null when it is missing, empty or too short", () => {
    expect(readCronSecret({})).toBeNull();
    expect(readCronSecret({ CRON_SECRET: "" })).toBeNull();
    expect(readCronSecret({ CRON_SECRET: "c".repeat(15) })).toBeNull();
  });
});

describe("readJudgeModel", () => {
  test("returns the configured gateway model id", () => {
    expect(readJudgeModel({ HONE_JUDGE_MODEL: "openai/gpt-5-mini" })).toBe("openai/gpt-5-mini");
  });

  test("returns the default model when the variable is missing or empty", () => {
    expect(readJudgeModel({})).toBe("anthropic/claude-haiku-5.5");
    expect(readJudgeModel({ HONE_JUDGE_MODEL: "" })).toBe("anthropic/claude-haiku-5.5");
  });
});
