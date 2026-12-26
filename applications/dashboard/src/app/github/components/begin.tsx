"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";

import { beginGithubApp } from "@/app/github/actions";
import { Alert } from "@/components/alert";
import { SubmitButton } from "@/components/button";
import type { GithubState } from "@/schemas/github";

const INITIAL_STATE: GithubState = { step: "idle", error: null };
const FIELD_CLASS_NAME =
  "w-full rounded-lg border border-line bg-paper px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function BeginFlow(): ReactNode {
  const [state, formAction] = useActionState(beginGithubApp, INITIAL_STATE);

  if (state.step === "redirect") {
    return <RedirectForm actionUrl={state.actionUrl} manifest={state.manifest} />;
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="account" className="font-medium">
          Where should the app live
        </label>
        <select id="account" name="account" defaultValue="personal" className={FIELD_CLASS_NAME}>
          <option value="personal">My personal account</option>
          <option value="organization">An organization</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="organization" className="font-medium">
          Organization name
        </label>
        <input
          id="organization"
          name="organization"
          type="text"
          autoComplete="off"
          aria-describedby="organization-help"
          className={FIELD_CLASS_NAME}
        />
        <p id="organization-help" className="text-sm text-muted">
          Only for an organization. Hone asks for contents and pull requests (write) and listens to
          pull request events. You pick the repositories when you install it.
        </p>
      </div>

      {state.step === "idle" && state.error !== null ? <Alert message={state.error} /> : null}

      <SubmitButton label="Continue" pendingLabel="Preparing" />
    </form>
  );
}

type RedirectFormProperties = {
  actionUrl: string;
  manifest: string;
};

function RedirectForm(properties: RedirectFormProperties): ReactNode {
  return (
    <form action={properties.actionUrl} method="post" className="flex flex-col gap-5">
      <input type="hidden" name="manifest" value={properties.manifest} />
      <p className="text-muted">
        GitHub opens next. Name the app and confirm, and GitHub brings you back here.
      </p>
      <button
        type="submit"
        className="rounded-lg bg-ink px-5 py-3 font-medium text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Create the app on GitHub
      </button>
    </form>
  );
}
