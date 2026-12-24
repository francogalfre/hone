"use server";

import { chooseProject } from "@/connect/choose";
import { failStep } from "@/connect/failure";
import { INVALID_FORM_MESSAGE } from "@/connect/messages";
import { saveConnection } from "@/connect/save";
import { connectStateSchema, projectStateSchema, stepInputSchema } from "@/connect/schema";
import type { ConnectState, StepInput } from "@/connect/schema";
import { VercelRequestError } from "@/vercel/errors";
import { VERCEL_TIMEOUT_IN_MILLISECONDS } from "@/vercel/limits";
import type { VercelContext } from "@/vercel/schema";

export async function advanceConnect(
  previous: ConnectState,
  formData: FormData,
): Promise<ConnectState> {
  const state = connectStateSchema.safeParse(previous);
  const input = stepInputSchema.safeParse(Object.fromEntries(formData));

  if (!state.success) {
    return failStep({ step: "token", error: null }, INVALID_FORM_MESSAGE);
  }

  if (!input.success) {
    return failStep(state.data, input.error.issues[0]?.message ?? INVALID_FORM_MESSAGE);
  }

  try {
    return await runStep(input.data, state.data);
  } catch (error) {
    if (error instanceof VercelRequestError) {
      return failStep(state.data, error.message);
    }

    throw error;
  }
}

async function runStep(input: StepInput, previous: ConnectState): Promise<ConnectState> {
  const context: VercelContext = {
    token: input.token,
    fetchFunction: fetch,
    timeoutInMilliseconds: VERCEL_TIMEOUT_IN_MILLISECONDS,
  };

  if (input.step === "token") {
    return chooseProject(context);
  }

  const project = projectStateSchema.safeParse(previous);

  if (!project.success) {
    return failStep(previous, INVALID_FORM_MESSAGE);
  }

  return saveConnection({
    context,
    previous: project.data,
    projectId: input.projectId,
    source: process.env,
  });
}
