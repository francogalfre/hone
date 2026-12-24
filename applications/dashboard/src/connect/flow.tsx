"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";

import { advanceConnect } from "@/connect/advance";
import { DoneStep } from "@/connect/done";
import { INITIAL_CONNECT_STATE } from "@/connect/initial";
import { ProjectStep } from "@/connect/project";
import { TokenStep } from "@/connect/token";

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
