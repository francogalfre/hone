import Link from "next/link";
import type { ReactNode } from "react";

export default function NotFoundPage(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-medium tracking-tight">
        This page is <span className="text-gray">not here.</span>
      </h1>

      <p className="text-lg text-muted">The link may be old, or the address may be mistyped.</p>

      <Link href="/" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper">
        Back to Hone
      </Link>
    </main>
  );
}
