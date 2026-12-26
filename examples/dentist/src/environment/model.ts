import { dentistEnvironmentSchema } from "@hone/dentist/environment/schema";
import type { EnvironmentSource } from "@hone/dentist/environment/schema";
import { MISSING_MODEL_MESSAGE } from "@hone/dentist/environment/text";

export function readDentistModelId(source: EnvironmentSource): string {
  const parsed = dentistEnvironmentSchema.safeParse(source);

  if (!parsed.success) throw new Error(MISSING_MODEL_MESSAGE);

  return parsed.data.DENTIST_MODEL;
}
