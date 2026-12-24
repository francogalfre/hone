import type { LoggedEvent } from "@/ingest/schema";

export function writeEventToStandardError(event: LoggedEvent): void {
  process.stderr.write(`${JSON.stringify(event)}\n`);
}
