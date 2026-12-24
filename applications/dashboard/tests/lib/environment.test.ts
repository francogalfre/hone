import { describe, expect, test } from "bun:test";

import { readEnvironment } from "@/lib/environment";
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
