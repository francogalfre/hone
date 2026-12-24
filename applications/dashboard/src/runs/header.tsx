import Link from "next/link";
import type { ReactNode } from "react";

import { CONNECT_PATH, HOME_PATH } from "@/runs/limits";

export function Header(): ReactNode {
  return (
    <header className="flex items-baseline justify-between gap-4">
      <Link href={HOME_PATH} className="text-xl font-medium tracking-tight">
        hone
      </Link>

      <Link href={CONNECT_PATH} className="text-sm text-muted underline underline-offset-4">
        Connect your agent
      </Link>
    </header>
  );
}
