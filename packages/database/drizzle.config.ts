import { defineConfig } from "drizzle-kit";
import { z } from "zod";

const databaseUrl = z.string().min(1).parse(process.env.DATABASE_URL);

export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/runs/table.ts", "./src/scores/table.ts"],
  out: "./migrations",
  dbCredentials: { url: databaseUrl },
});
