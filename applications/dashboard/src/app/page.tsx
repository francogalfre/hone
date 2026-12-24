import { connection } from "next/server";
import type { ReactNode } from "react";

import { getDatabase } from "@/storage/database";
import { parseCursor } from "@/runs/cursor";
import { EmptyState } from "@/runs/empty";
import { Header } from "@/runs/header";
import { RunList } from "@/runs/list";
import { loadRunPage } from "@/runs/newest";
import { Pager } from "@/runs/pager";

type HomePageProperties = {
  searchParams: Promise<{ before?: string | string[] }>;
};

export default async function HomePage(properties: HomePageProperties): Promise<ReactNode> {
  await connection();

  const { before } = await properties.searchParams;
  const cursor = parseCursor(before);
  const page = await loadRunPage(getDatabase(), cursor);

  if (page.rows.length === 0 && cursor === undefined) {
    return <EmptyState />;
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-6 py-10">
      <Header />

      <h1 className="text-4xl font-medium tracking-tight">
        Runs <span className="text-gray">of your agent.</span>
      </h1>

      <RunList rows={page.rows} />

      <Pager isFirstPage={cursor === undefined} olderCursor={page.olderCursor} />
    </main>
  );
}
