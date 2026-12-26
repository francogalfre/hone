# Environment

Every environment variable, who sets it and what it does. Add a line here in the same branch that adds a variable. Every variable is parsed with Zod at startup. Locally, put them in `applications/dashboard/.env.local`, which git ignores.

## Set by the platform

You never type these. Vercel integrations and Hone's setup screens write them.

| variable | set by | what it is |
| --- | --- | --- |
| `DATABASE_URL` | Neon integration | Postgres connection string |
| `BLOB_READ_WRITE_TOKEN` | Blob store | Private trace storage |
| `VERCEL_PROJECT_PRODUCTION_URL` | Vercel | Hone's own address, sent to the agent as `HONE_URL` |
| `VERCEL_PROJECT_ID` | Vercel | Hone's own project, where the GitHub screen writes the app credentials |

## You set for traces

Two values. Nothing else is needed to receive traces and read them.

| variable | how to get it | what it is |
| --- | --- | --- |
| `HONE_INGEST_TOKEN` | `openssl rand -hex 32` | Shared secret the SDK sends with each batch. At least 32 characters |
| `HONE_PASSWORD` | You choose it | Password of the dashboard, any user name. At least 12 characters |

The connect screen copies `HONE_INGEST_TOKEN` to the agent as `HONE_TOKEN`.

## You set for the nightly judge

Optional. Without them the dashboard works, and no run is scored.

| variable | how to get it | what it is |
| --- | --- | --- |
| `CRON_SECRET` | `openssl rand -hex 32` | Vercel sends it to the nightly schedule. `/api/nightly` answers 503 without it. At least 16 characters |
| `AI_GATEWAY_API_KEY` | Your AI Gateway key | Pays for the judge's model calls. On Vercel, OIDC can replace it |
| `HONE_JUDGE_MODEL` | Optional | Gateway model id of the judge. Default `anthropic/claude-haiku-5.5` |

## You set for the GitHub App

Optional. The `/github` screen writes these as sensitive variables, so you do not type them.

| variable | what it is |
| --- | --- |
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET` | Your own GitHub App. The private key is a multi line PEM, read on the next deployment |

## Written to the agent's project

| variable | what it is |
| --- | --- |
| `HONE_URL` | Address of your Hone deployment, written by the connect screen |
| `HONE_TOKEN` | Same value as `HONE_INGEST_TOKEN`, written by the connect screen |
