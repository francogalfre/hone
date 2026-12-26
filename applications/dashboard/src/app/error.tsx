"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type ErrorPageProperties = {
  retry: () => void;
};

export default function ErrorPage(properties: ErrorPageProperties): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-medium tracking-tight">
        Something <span className="text-gray">broke.</span>
      </h1>

      <p className="text-lg text-muted">The page failed to load. Try again, or go back home.</p>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={properties.retry}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper"
        >
          Try again
        </button>

        <Link
          href="/"
          className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink"
        >
          Back to Hone
        </Link>
      </div>
    </main>
  );
}
