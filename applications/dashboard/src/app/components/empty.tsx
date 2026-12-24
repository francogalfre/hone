import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { CONNECT_PATH, REGISTER_LINE } from "@/lib/site";

const STONE_IMAGE = {
  path: "/stone.png",
  description: "The Hone mark: a whetstone with the Dagaz rune glowing in orange",
  widthInPixels: 160,
  heightInPixels: 157,
} as const;

export function EmptyState(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <Image
        src={STONE_IMAGE.path}
        alt={STONE_IMAGE.description}
        width={STONE_IMAGE.widthInPixels}
        height={STONE_IMAGE.heightInPixels}
        priority
      />

      <h1 className="text-5xl font-medium tracking-tight">
        Your agent gets <span className="text-gray">sharper every night.</span>
      </h1>

      <p className="text-lg text-muted">
        Hone reads your agent&apos;s traces, finds where it fails, proves a fix on real cases and
        opens a pull request.
      </p>

      <Link
        href={CONNECT_PATH}
        className="rounded-lg bg-ink px-5 py-3 font-medium text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Connect your agent
      </Link>

      <p className="text-sm text-muted">No traces yet. After connecting, add one line:</p>

      <pre className="max-w-full overflow-x-auto rounded-lg border border-line px-4 py-3 text-left font-mono text-sm text-ink">
        {REGISTER_LINE}
      </pre>
    </main>
  );
}
