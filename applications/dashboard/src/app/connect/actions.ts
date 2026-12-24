"use server";

import { advanceConnection } from "@/controllers/connect";
import type { ConnectState } from "@/schemas/connect";

export async function advanceConnect(
  previous: ConnectState,
  formData: FormData,
): Promise<ConnectState> {
  return advanceConnection(previous, formData);
}
