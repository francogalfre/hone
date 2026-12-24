import { z } from "zod";

import { TOKEN_MAXIMUM_LENGTH } from "@/connect/limits";
import type { EnvironmentSource } from "@/environment/schema";
import type { VercelContext } from "@/vercel/schema";

const projectChoiceSchema = z.object({ id: z.string(), name: z.string() });

const projectGroupSchema = z.object({
  teamId: z.string().nullable(),
  label: z.string(),
  projects: z.array(projectChoiceSchema),
});

const tokenFieldSchema = z
  .string("Paste a Vercel access token.")
  .trim()
  .min(1, "Paste a Vercel access token.")
  .max(TOKEN_MAXIMUM_LENGTH, "That does not look like a Vercel access token.");

export const projectStateSchema = z.object({
  step: z.literal("project"),
  token: z.string(),
  groups: z.array(projectGroupSchema),
  error: z.string().nullable(),
});

export const connectStateSchema = z.discriminatedUnion("step", [
  z.object({ step: z.literal("token"), error: z.string().nullable() }),
  projectStateSchema,
  z.object({ step: z.literal("done"), projectName: z.string() }),
]);

export const stepInputSchema = z.discriminatedUnion("step", [
  z.object({ step: z.literal("token"), token: tokenFieldSchema }),
  z.object({
    step: z.literal("project"),
    token: tokenFieldSchema,
    projectId: z
      .string("Choose a project from the list.")
      .min(1, "Choose a project from the list."),
  }),
]);

export type ConnectState = z.output<typeof connectStateSchema>;

export type ProjectState = z.output<typeof projectStateSchema>;

export type ProjectGroup = z.output<typeof projectGroupSchema>;

export type ProjectScope = { teamId: string | null; label: string };

export type StepInput = z.output<typeof stepInputSchema>;

export type ProjectChoice = ProjectGroup["projects"][number];

export type ProjectMatch = { teamId: string | null; project: ProjectChoice };

export type SaveConnectionRequest = {
  context: VercelContext;
  previous: ProjectState;
  projectId: string;
  source: EnvironmentSource;
};
