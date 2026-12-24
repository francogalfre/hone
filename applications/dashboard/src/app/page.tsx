import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-6">
      <h1 className="text-4xl font-medium tracking-tight">Hone</h1>

      <p className="text-muted">No traces yet. Add Hone to your agent to send the first one.</p>
    </main>
  );
}
