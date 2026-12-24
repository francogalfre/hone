import { z } from "zod";

export const dentistEnvironmentSchema = z.object({
  DENTIST_MODEL: z.string().min(1),
});

export type EnvironmentSource = Record<string, string | undefined>;
