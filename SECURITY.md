# Security policy

Hone reads real conversations of your agent's users, so we take reports seriously.

## Reporting a vulnerability

Report it privately through [GitHub private vulnerability reporting](https://github.com/francogalfre/hone/security/advisories/new). Do not open a public issue.

Include what you found, how to reproduce it and what an attacker could do with it.

## Scope

- The dashboard and its API in `applications/dashboard`.
- `@hone/sdk` and every package in `packages/`.
- Anything that could leak a trace, a key or a token, or let trace text steer the judge or the optimizer.
- The repository's workflows and dependencies.

## Privacy

Hone is self hosted. Traces, keys and tokens live in your own Vercel project and database. Hone's authors receive nothing.

How each of these is protected is in [documentation/security.md](./documentation/security.md).
