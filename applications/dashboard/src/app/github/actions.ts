"use server";

import { cookies } from "next/headers";

import { finishManifestFlow, startManifestFlow } from "@/controllers/github";
import { generateState, STATE_COOKIE_NAME, syncStateCookie } from "@/lib/state";
import type { GithubState } from "@/schemas/github";

export async function beginGithubApp(
  previous: GithubState,
  formData: FormData,
): Promise<GithubState> {
  const state = await startManifestFlow(previous, formData, { source: process.env, generateState });

  syncStateCookie(await cookies(), state);

  return state;
}

export async function finishGithubApp(
  previous: GithubState,
  formData: FormData,
): Promise<GithubState> {
  const cookieStore = await cookies();
  const state = await finishManifestFlow(previous, formData, {
    source: process.env,
    stateCookie: cookieStore.get(STATE_COOKIE_NAME)?.value,
    fetchFunction: fetch,
  });

  syncStateCookie(cookieStore, state);

  return state;
}
