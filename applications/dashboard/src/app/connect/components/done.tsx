import type { ReactNode } from "react";

import { REGISTER_LINE, SDK_PACKAGE_NAME } from "@/lib/site";

type DoneStepProperties = {
  projectName: string;
};

const INSTALL_COMMAND = `bun add ${SDK_PACKAGE_NAME}`;
const CODE_CLASS_NAME =
  "overflow-x-auto rounded-lg border border-line px-4 py-3 font-mono text-sm text-ink";

export function DoneStep(properties: DoneStepProperties): ReactNode {
  return (
    <div className="flex flex-col gap-8">
      <p className="text-muted">
        <span className="font-medium text-ink">{properties.projectName}</span> now has HONE_URL and
        HONE_TOKEN.
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="font-medium">1. Install the SDK</h2>
        <pre className={CODE_CLASS_NAME}>{INSTALL_COMMAND}</pre>
        <p className="text-sm text-muted">The package is not on npm yet.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-medium">2. Add one line to instrumentation.ts</h2>
        <pre className={CODE_CLASS_NAME}>{REGISTER_LINE}</pre>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-medium">3. Deploy your agent</h2>
        <p className="text-sm text-muted">
          Variables reach only new deployments, so the first trace arrives after you deploy.
        </p>
      </section>
    </div>
  );
}
