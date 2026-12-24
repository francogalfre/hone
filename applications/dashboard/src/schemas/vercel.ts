import { z } from "zod";

export class VercelRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VercelRequestError";
  }
}

export type FetchFunction = (input: string, init: RequestInit) => Promise<Response>;

export type VercelContext = {
  token: string;
  fetchFunction: FetchFunction;
  timeoutInMilliseconds: number;
};

export type ConnectProjectRequest = {
  context: VercelContext;
  projectId: string;
  teamId: string | null;
  honeUrl: string;
  honeToken: string;
};

export const teamSchema = z.object({ id: z.string(), slug: z.string(), name: z.string() });

export const teamsAnswerSchema = z.object({ teams: z.array(teamSchema) });

export const projectSchema = z.object({ id: z.string(), name: z.string() });

const continuationSchema = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((continuation) =>
    continuation === null || continuation === undefined ? null : String(continuation),
  );

const pagedProjectsSchema = z
  .object({
    projects: z.array(projectSchema),
    pagination: z.object({ next: continuationSchema }).optional(),
  })
  .transform((answer) => ({ projects: answer.projects, next: answer.pagination?.next ?? null }));

const plainProjectsSchema = z
  .array(projectSchema)
  .transform((projects) => ({ projects, next: null }));

export const projectsAnswerSchema = z.union([plainProjectsSchema, pagedProjectsSchema]);

export const variablesAnswerSchema = z.object({
  failed: z.array(z.looseObject({})).default([]),
});

export type VercelTeam = z.output<typeof teamSchema>;

export type VercelProject = z.output<typeof projectSchema>;
