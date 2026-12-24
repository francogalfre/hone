import { projectStateSchema } from "@/connect/schema";
import type { ConnectState } from "@/connect/schema";

export function failStep(previous: ConnectState, message: string): ConnectState {
  const project = projectStateSchema.safeParse(previous);

  if (project.success) {
    return { ...project.data, error: message };
  }

  return { step: "token", error: message };
}
