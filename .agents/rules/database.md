---
description: Schema, migrations and storage
paths:
  - "packages/database/**"
---

# Database

Full rules: `documentation/engineering.md`.

- Neon Postgres with Drizzle. Every schema change is a migration in the same branch.
- Rows hold what the dashboard lists and filters. Full traces go to private Blob, and the row keeps the pointer.
- No trace text in indexes or logs.
- Check the Drizzle and Neon docs for the installed versions before writing a migration.
