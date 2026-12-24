import type { ReactNode } from "react";

import { TextBlock } from "@/app/runs/[id]/components/text";

type InstructionsProperties = {
  instructions: string;
};

export function Instructions(properties: InstructionsProperties): ReactNode {
  return (
    <details className="flex flex-col gap-3">
      <summary className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
        Instructions
      </summary>

      <div className="pt-3">
        <TextBlock label="System prompt" text={properties.instructions} />
      </div>
    </details>
  );
}
