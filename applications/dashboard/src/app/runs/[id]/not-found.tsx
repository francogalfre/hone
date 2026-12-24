import Link from "next/link";
import type { ReactNode } from "react";

import { Header } from "@/components/header";
import { HOME_PATH } from "@/lib/site";

export default function RunNotFound(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-6 py-10">
      <Header />

      <h1 className="text-4xl font-medium tracking-tight">
        Run <span className="text-gray">not found.</span>
      </h1>

      <p className="text-muted">No run has this address. Check it, or pick one from the list.</p>

      <Link href={HOME_PATH} className="text-muted underline underline-offset-4">
        Back to the runs
      </Link>
    </main>
  );
}
