"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";

import { DoneStep } from "@/app/connect/components/done";
import { ProjectStep } from "@/app/connect/components/project";
import { TokenStep } from "@/app/connect/components/token";
import { advanceConnect } from "@/app/connect/actions";
import type { ConnectState } from "@/schemas/connect";

const INITIAL_CONNECT_STATE: ConnectState = { step: "token", error: null };

export function ConnectFlow(): ReactNode {
  const [state, formAction] = useActionState(advanceConnect, INITIAL_CONNECT_STATE);

  if (state.step === "done") {
    return <DoneStep projectName={state.projectName} />;
  }

  if (state.step === "project") {
    return <ProjectStep formAction={formAction} state={state} />;
  }

  return <TokenStep formAction={formAction} error={state.error} />;
}
