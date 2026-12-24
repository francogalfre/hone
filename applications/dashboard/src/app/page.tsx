import type { ReactNode } from "react";

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-medium tracking-tight">
        Your agent gets <span className="text-gray">sharper every night.</span>
      </h1>

      <p className="text-muted">No traces yet. Add Hone to your agent to send the first one.</p>
    </main>
  );
}
