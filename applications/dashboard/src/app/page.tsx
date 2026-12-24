import Image from "next/image";
import type { ReactNode } from "react";

import { STONE_IMAGE } from "@/app/stone";

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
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

      <p className="font-mono text-sm text-gray">
        No traces yet. Add Hone to your agent to send the first one.
      </p>
    </main>
  );
}
