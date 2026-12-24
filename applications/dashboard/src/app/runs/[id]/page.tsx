import { findRun } from "@hone/database/runs/find";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { readEnvironment } from "@/environment/read";
import { Header } from "@/runs/header";
import { Instructions } from "@/runs/instructions";
import { Messages } from "@/runs/messages";
import { TraceMissing } from "@/runs/missing";
import { openRun } from "@/runs/open";
import { Steps } from "@/runs/steps";
import { Summary } from "@/runs/summary";
import { createBlobStorage } from "@/storage/blob";
import { getDatabase } from "@/storage/database";

type RunPageProperties = {
  params: Promise<{ id: string }>;
};

export default async function RunPage(properties: RunPageProperties): Promise<ReactNode> {
  await connection();

  const { id } = await properties.params;
  const storage = createBlobStorage(readEnvironment(process.env).blobReadWriteToken);
  const opened = await openRun({
    id,
    findRow: (runId) => findRun(getDatabase(), runId),
    loadTrace: storage.loadTrace,
  });

  if (opened === undefined) {
    notFound();
  }

  const { row, run } = opened;

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-6 py-10">
      <Header />

      <Summary row={row} failureReason={run?.failureReason ?? null} />

      {run === undefined ? (
        <TraceMissing />
      ) : (
        <>
          {run.instructions.length === 0 ? null : <Instructions instructions={run.instructions} />}
          <Messages messages={run.messages} />
          <Steps steps={run.steps} />
        </>
      )}
    </main>
  );
}
