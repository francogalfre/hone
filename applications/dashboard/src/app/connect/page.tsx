import { connection } from "next/server";
import type { ReactNode } from "react";

import { Alert } from "@/app/connect/components/alert";
import { ConnectFlow } from "@/app/connect/components/flow";
import { MISSING_ADDRESS_MESSAGE } from "@/controllers/connect";
import { readHoneUrl } from "@/lib/environment";

export default async function ConnectPage(): Promise<ReactNode> {
  await connection();

  const honeUrl = readHoneUrl(process.env);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-medium tracking-tight">
          Connect <span className="text-gray">your agent.</span>
        </h1>
        <p className="text-muted">Point your agent at this Hone so it can send traces here.</p>
      </header>

      {honeUrl === null ? <Alert message={MISSING_ADDRESS_MESSAGE} /> : <ConnectFlow />}
    </main>
  );
}
