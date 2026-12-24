# Contributing

The source of truth is [documentation/](./documentation/). Start with [workflow.md](./documentation/workflow.md), [engineering.md](./documentation/engineering.md) and [code.md](./documentation/code.md).

## Setup

1. Install Bun 1.4.
2. `bun install` (also installs the git hooks).
3. `bun run dev`.

## Branch and pull request flow

- Branch from `main` as `<type>/<what-it-does>`, for example `feature/ingest-endpoint`. Types: `feature`, `fix`, `refactor`, `documentation`, `chore`, `ci`, `test`, `perf`, `build`, `revert`.
- Never commit or push to `main`.
- One topic per pull request. Fill the template, link the issue, get CI green.
- Pull requests are squash merged.

## Commits

One line, no body, no footer: `type(scope): summary`, lowercase and imperative. Example: `fix(dashboard): show runs newest first`. No co-author or tool attribution lines.

## Checks

Run from the root before opening a pull request:

```bash
bun run lint
bun run check:format
bun run check:types
bun run test
bun run build
```

## Bugs and ideas

Use the issue templates. Issues are public: never paste keys or real conversations of your users.

## Security

Report vulnerabilities privately, see [SECURITY.md](./SECURITY.md).

## Conduct

Be respectful and constructive; harassment is not tolerated.
