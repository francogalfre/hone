import type { Outcome } from "@hone/sdk/trace/schema";

const MILLISECONDS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_HOUR = SECONDS_PER_MINUTE * MINUTES_PER_HOUR;
const TENTHS_PER_SECOND = 10;
const ISO_MINUTE_LENGTH = 16;
const TOKEN_LOCALE = "en-US";
const TIME_ZONE_LABEL = "UTC";
const JSON_INDENTATION = 2;

const OUTCOME_LABELS = {
  completed: "Completed",
  failed: "Failed",
} as const satisfies Record<Outcome, string>;

const tokenFormat = new Intl.NumberFormat(TOKEN_LOCALE);

export function formatDuration(durationInMilliseconds: number): string {
  const nonNegativeMilliseconds = Math.max(0, durationInMilliseconds);

  if (nonNegativeMilliseconds < MILLISECONDS_PER_SECOND) {
    return `${Math.round(nonNegativeMilliseconds)} ms`;
  }

  const seconds =
    Math.round((nonNegativeMilliseconds / MILLISECONDS_PER_SECOND) * TENTHS_PER_SECOND) /
    TENTHS_PER_SECOND;

  if (seconds < SECONDS_PER_MINUTE) {
    return `${seconds.toFixed(1)} s`;
  }

  return formatLongDuration(Math.round(nonNegativeMilliseconds / MILLISECONDS_PER_SECOND));
}

function formatLongDuration(totalSeconds: number): string {
  if (totalSeconds < SECONDS_PER_HOUR) {
    const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);

    return `${minutes} min ${totalSeconds % SECONDS_PER_MINUTE} s`;
  }

  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);

  return `${Math.floor(totalMinutes / MINUTES_PER_HOUR)} h ${totalMinutes % MINUTES_PER_HOUR} min`;
}

export function formatTokens(tokenCount: number): string {
  return tokenFormat.format(tokenCount);
}

export function formatStartTime(startedAt: Date): string {
  const isoText = startedAt.toISOString().slice(0, ISO_MINUTE_LENGTH).replace("T", " ");

  return `${isoText} ${TIME_ZONE_LABEL}`;
}

export function formatOutcome(outcome: Outcome): string {
  return OUTCOME_LABELS[outcome];
}

export function prettifyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, JSON_INDENTATION);
  } catch {
    return text;
  }
}
