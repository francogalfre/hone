import { ingestTokenSchema, productionHostSchema } from "@/environment/schema";
import type { EnvironmentSource } from "@/environment/schema";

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
