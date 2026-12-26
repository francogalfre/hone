import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { Instructions } from "@/app/runs/[id]/components/instructions";
import { Messages } from "@/app/runs/[id]/components/messages";
import { TraceMissing } from "@/app/runs/[id]/components/missing";
import { Scores } from "@/app/runs/[id]/components/scores";
import { Steps } from "@/app/runs/[id]/components/steps";
import { Summary } from "@/app/runs/[id]/components/summary";
import { Header } from "@/components/header";
import { openStoredRun } from "@/controllers/runs";
import { loadScoreEntries } from "@/controllers/scores";

type RunPageProperties = {
  params: Promise<{ id: string }>;
};

export default async function RunPage(properties: RunPageProperties): Promise<ReactNode> {
  await connection();

  const { id } = await properties.params;
  const opened = await openStoredRun(id);

  if (opened === undefined) {
    notFound();
  }

  const { row, run } = opened;
  const scoreEntries = await loadScoreEntries(row.id);

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-6 py-10">
      <Header />

      <Summary row={row} failureReason={run?.failureReason ?? null} />

      <Scores entries={scoreEntries} />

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
