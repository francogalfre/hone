"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";

import { finishGithubApp } from "@/app/github/actions";
import { Alert } from "@/components/alert";
import { SubmitButton } from "@/components/button";
import { GITHUB_PATH } from "@/lib/site";
import type { GithubState } from "@/schemas/github";

const TOKENS_URL = "https://vercel.com/account/tokens";
const INITIAL_STATE: GithubState = { step: "idle", error: null };
const LINK_CLASS_NAME =
  "text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink";

type FinishFlowProperties = {
  code: string;
  state: string;
};

export function FinishFlow(properties: FinishFlowProperties): ReactNode {
  const [state, formAction] = useActionState(finishGithubApp, INITIAL_STATE);

  if (state.step === "done") {
    return <DoneNotice installUrl={state.installUrl} />;
  }

  if (state.step === "spent") {
    return (
      <div className="flex flex-col gap-5">
        <Alert message={state.message} />
        <a href={GITHUB_PATH} className={LINK_CLASS_NAME}>
          Start again
        </a>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="code" value={properties.code} />
      <input type="hidden" name="state" value={properties.state} />

      <div className="flex flex-col gap-2">
        <label htmlFor="token" className="font-medium">
          Vercel access token
        </label>
        <input
          id="token"
          name="token"
          type="password"
          autoComplete="off"
          required
          aria-describedby="token-help"
          className="w-full rounded-lg border border-line bg-paper px-4 py-3 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
        <p id="token-help" className="text-sm text-muted">
          The app is created. Hone uses the token once to save its three credentials in its own
          Vercel project and never stores it.{" "}
          <a href={TOKENS_URL} target="_blank" rel="noreferrer" className={LINK_CLASS_NAME}>
            Create a token
          </a>
        </p>
      </div>

      {state.step === "idle" && state.error !== null ? <Alert message={state.error} /> : null}

      <SubmitButton label="Save credentials" pendingLabel="Saving" />
    </form>
  );
}

type DoneNoticeProperties = {
  installUrl: string;
};

function DoneNotice(properties: DoneNoticeProperties): ReactNode {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">
        Credentials saved. Redeploy Hone so it reads them, then install the app on the repositories
        you choose. Until you redeploy, this page still offers the setup. Do not start it again.
      </p>
      <a href={properties.installUrl} target="_blank" rel="noreferrer" className={LINK_CLASS_NAME}>
        Install the app
      </a>
    </div>
  );
}
