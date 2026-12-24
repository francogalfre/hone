import type { ReactNode } from "react";

import type { RunRow } from "@hone/database/runs/schema";

import { RunItem } from "@/runs/item";

type RunListProperties = {
  rows: RunRow[];
};

export function RunList(properties: RunListProperties): ReactNode {
  return (
    <ul className="flex flex-col border-y border-line">
      {properties.rows.map((row) => (
        <RunItem key={row.id} row={row} />
      ))}
    </ul>
  );
}
