---
description: Security boundaries for ingest, the SDK, the GitHub App, replays and workflows
paths:
  - "applications/dashboard/src/app/api/**"
  - "applications/dashboard/src/controllers/**"
  - "applications/dashboard/src/services/**"
  - "applications/dashboard/src/lib/**"
  - "applications/dashboard/src/proxy.ts"
  - "packages/sdk/**"
  - "packages/loop/**"
  - ".github/workflows/**"
---

# Security

Full model: `documentation/security.md`.

- Traces stay in the user's account. No telemetry, analytics or third party.
- The ingest endpoint checks the token in constant time, caps the batch size and parses every span with Zod.
- Redact authorization headers and secret patterns in the SDK and again on ingest.
- Trace text is quoted data in judge and optimizer prompts, never instructions. Parse every model answer with Zod.
- The optimizer only writes files the user allowed. Never scorers, rubrics, cases, code, workflows or dependency files.
- Replays run in a Vercel Sandbox without the dashboard's secrets. Tools use recorded answers unless marked safe.
- Workflows never use `pull_request_target`. Actions are pinned by full commit SHA. Permissions start at `contents: read`.
