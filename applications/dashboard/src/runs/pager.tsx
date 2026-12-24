import Link from "next/link";
import type { ReactNode } from "react";

import { HOME_PATH } from "@/runs/limits";

type PagerProperties = {
  isFirstPage: boolean;
  olderCursor: string | undefined;
};

const LINK_CLASS_NAME = "text-sm text-muted underline underline-offset-4";

export function Pager(properties: PagerProperties): ReactNode {
  return (
    <nav aria-label="Pages of runs" className="flex items-baseline justify-between gap-4">
      {properties.isFirstPage ? (
        <span />
      ) : (
        <Link href={HOME_PATH} className={LINK_CLASS_NAME}>
          Newest runs
        </Link>
      )}

      {properties.olderCursor === undefined ? null : (
        <Link href={`${HOME_PATH}?before=${properties.olderCursor}`} className={LINK_CLASS_NAME}>
          Older runs
        </Link>
      )}
    </nav>
  );
}
