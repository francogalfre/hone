# @hone/database

Postgres schema, migrations and the stored types for a Hone deployment: runs, steps, scores, failure modes, cases and proposals. Neon through the Vercel Marketplace, Drizzle for the schema. The types the rest of the code shares are inferred from these tables.

Full traces do not live here: they go to private Vercel Blob, and a run row keeps the pointer.

Status: not built yet.
