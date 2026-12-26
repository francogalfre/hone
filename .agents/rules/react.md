---
description: React and Next.js rules for the dashboard
paths:
  - "applications/dashboard/**"
---

# React and Next.js

Full rules: `documentation/code.md` and `documentation/design.md`.

- Layout of `src`: `app` (routes, each page with its own `components/` and `actions.ts`), `components` (used by two or more pages), `controllers`, `services`, `schemas`, `lib`, `utils`, `workflows` (the `"use workflow"` and `"use step"` files). A Client Component never imports a server module. See `documentation/code.md`.
- Server Components by default. A Client Component only for real interaction, in its own file.
- One function component per file, named after what it shows.
- The React Compiler memoizes. No `useMemo`, `useCallback` or `memo` without a measurement.
- Effects only to sync with the outside world. Never to derive state.
- Styling with Tailwind and the theme tokens in `src/styles/global.css`. No hex values in components.
- Route handlers parse every request body with Zod before using it.
- Read the `vercel-react-best-practices` skill before a new screen.
