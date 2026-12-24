import type { ReactNode } from "react";

import { Alert } from "@/app/connect/components/alert";
import { SubmitButton } from "@/app/connect/components/button";

const TOKENS_URL = "https://vercel.com/account/tokens";

type TokenStepProperties = {
  formAction: (formData: FormData) => void;
  error: string | null;
};

export function TokenStep(properties: TokenStepProperties): ReactNode {
  return (
    <form action={properties.formAction} className="flex flex-col gap-5">
      <input type="hidden" name="step" value="token" />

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
          Hone uses it once to write two variables to your agent&apos;s project and never stores it.{" "}
          <a
            href={TOKENS_URL}
            target="_blank"
            rel="noreferrer"
            className="text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink"
          >
            Create a token
          </a>
        </p>
      </div>

      {properties.error === null ? null : <Alert message={properties.error} />}

      <SubmitButton label="Find my projects" pendingLabel="Looking" />
    </form>
  );
}
