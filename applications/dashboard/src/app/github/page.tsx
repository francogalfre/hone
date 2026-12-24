import { connection } from "next/server";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";

import { BeginFlow } from "@/app/github/components/begin";
import { FinishFlow } from "@/app/github/components/finish";
import { Alert } from "@/components/alert";
import { MISSING_ADDRESS_MESSAGE } from "@/controllers/connect";
import { readManifestReturn } from "@/controllers/github";
import { hasGithubCredentials, readHoneUrl, readOwnProjectId } from "@/lib/environment";
import { isServedFromProduction, STATE_COOKIE_NAME } from "@/lib/state";
import { GITHUB_PATH } from "@/lib/site";
import type { ReturnQuery } from "@/schemas/github";

type GithubPageProperties = {
  searchParams: Promise<ReturnQuery>;
};

const MISSING_PROJECT_MESSAGE =
  "Hone does not know its own Vercel project. VERCEL_PROJECT_ID is missing. Vercel sets it on every deployment; when running locally, set it by hand.";
const MISMATCH_MESSAGE =
  "This page was not opened from the button on Hone, so it was refused. Start again.";
const ALREADY_SET_UP_MESSAGE =
  "A GitHub App is already set up: GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY and GITHUB_WEBHOOK_SECRET exist. To make another one, delete those variables in Vercel and redeploy.";

export default async function GithubPage(properties: GithubPageProperties): Promise<ReactNode> {
  await connection();

  const query = await properties.searchParams;
  const stateCookie = (await cookies()).get(STATE_COOKIE_NAME)?.value;
  const requestHost = (await headers()).get("host");

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-medium tracking-tight">
          Connect <span className="text-gray">GitHub.</span>
        </h1>
        <p className="text-muted">
          Hone opens its pull requests through a GitHub App that you own.
        </p>
      </header>

      {renderBody(query, stateCookie, requestHost)}
    </main>
  );
}

function renderBody(
  query: ReturnQuery,
  stateCookie: string | undefined,
  requestHost: string | null,
): ReactNode {
  if (hasGithubCredentials(process.env)) {
    return <p className="text-muted">{ALREADY_SET_UP_MESSAGE}</p>;
  }

  const honeUrl = readHoneUrl(process.env);

  if (honeUrl === null) {
    return <Alert message={MISSING_ADDRESS_MESSAGE} />;
  }

  if (readOwnProjectId(process.env) === null) {
    return <Alert message={MISSING_PROJECT_MESSAGE} />;
  }

  if (!isServedFromProduction(requestHost, honeUrl)) {
    return <ProductionLink productionUrl={`${honeUrl}${GITHUB_PATH}`} />;
  }

  const manifestReturn = readManifestReturn(query, stateCookie);

  if (manifestReturn.kind === "exchange") {
    return <FinishFlow code={manifestReturn.code} state={manifestReturn.state} />;
  }

  return (
    <>
      {manifestReturn.kind === "mismatch" ? <Alert message={MISMATCH_MESSAGE} /> : null}
      <BeginFlow />
    </>
  );
}

type ProductionLinkProperties = {
  productionUrl: string;
};

function ProductionLink(properties: ProductionLinkProperties): ReactNode {
  return (
    <p className="text-muted">
      GitHub sends you back to Hone&apos;s production address, so the setup must start there.{" "}
      <a
        href={properties.productionUrl}
        className="text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink"
      >
        Open it on the production address
      </a>
    </p>
  );
}
