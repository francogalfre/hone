<a id="readme-top"></a>

<div align="center">
  <img src="branding/icons/stone.png" alt="The Hone mark: a whetstone with the Dagaz rune glowing in orange" width="240">

  <h3 align="center">Hone</h3>

  <p align="center">
    <b>Your agent gets sharper every night.</b>
    <br />
    Hone reads your AI SDK traces, finds where your agent fails, proves a fix on real cases and opens a pull request. Open source, on your own Vercel.
    <br />
    <br />
    <a href="documentation">Explore the documentation »</a>
  </p>
</div>

## What it does

You ship an agent, people use it, and some conversations go wrong. Today you find them by reading logs and fix them by editing the prompt and hoping. Hone closes that loop on your own Vercel account:

1. **Capture**: two lines in `instrumentation.ts` send every AI SDK call to your Hone.
2. **Judge**: each night a sample of runs is scored by judges you calibrate with your own pass or fail marks.
3. **Group**: failures become named modes, like "rescheduling books a second appointment".
4. **Cases**: real failing runs become test cases, opened as a pull request.
5. **Improve**: Hone proposes one change, replays old and new on cases the change never saw, and opens a pull request only when the new version wins.

Your traces never leave your account. Your AI Gateway key pays for the judging. You merge every change.

## Status

Scaffold. Nothing works yet besides the dashboard's health check. The plan and its milestones are in [documentation/plan.md](./documentation/plan.md).

## Getting started

Requires Bun 1.4.

```bash
bun install
bun run dev
```

Then open `http://localhost:3000`.

## How it is built

TypeScript across the board: Next.js for the dashboard and API, Vercel Workflow and Schedules for the nightly loop, Vercel Sandbox for replays, Neon Postgres and private Blob for storage, GEPA from Ax for prompt optimization. Details in [documentation/engineering.md](./documentation/engineering.md).

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md). Agents start at [.agents/AGENTS.md](./.agents/AGENTS.md).

## License

MIT. See [LICENSE](./LICENSE).

<p align="right">(<a href="#readme-top">back to top</a>)</p>
