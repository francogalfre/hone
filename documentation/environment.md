# Environment

Every environment variable, who reads it and where it lives. Add a line here in the same branch that adds a variable. Every variable is parsed with Zod at startup.

| variable | read by | where it lives | what it is |
| --- | --- | --- | --- |
| `DATABASE_URL` | dashboard | Vercel, set by the Neon integration | Postgres connection string |
| `BLOB_READ_WRITE_TOKEN` | dashboard | Vercel, set by the Blob store | Private trace storage |
| `AI_GATEWAY_API_KEY` | dashboard | Vercel, the user's own key, or OIDC on Vercel | Judge and optimizer model calls |
| `HONE_INGEST_TOKEN` | dashboard | Vercel, chosen at setup, at least 32 characters | Shared secret the SDK sends with each batch |
| `HONE_PASSWORD` | dashboard | Vercel, chosen at setup, at least 12 characters | Password of the dashboard, for any user name |
| `VERCEL_PROJECT_PRODUCTION_URL` | dashboard | Vercel, set by the platform | Hone's own address, written to the agent's project as `HONE_URL` |
| `HONE_URL` | `@hone/sdk` in the user's agent | the agent's project | Address of the user's Hone deployment, written by the connect screen |
| `HONE_TOKEN` | `@hone/sdk` in the user's agent | the agent's project | Same value as `HONE_INGEST_TOKEN` |
| `CRON_SECRET` | dashboard | Vercel, chosen at setup, at least 16 random characters | Vercel sends it as `Authorization: Bearer` to the nightly schedule. `/api/nightly` answers 503 without it |
| `HONE_JUDGE_MODEL` | dashboard | Vercel, optional | AI Gateway model id of the judge. Default `anthropic/claude-haiku-5.5` |
| `VERCEL_PROJECT_ID` | dashboard | Vercel, set by the platform | Hone's own project, where the GitHub screen writes the app credentials |
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET` | dashboard | Vercel, written as sensitive variables by the `/github` screen, optional until then | The user's own GitHub App. The private key is a multi line PEM, read on the next deployment |
