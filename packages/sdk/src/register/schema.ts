import { z } from "zod";

import type { ReadableSpan } from "@opentelemetry/sdk-trace-base";

const MINIMUM_TOKEN_LENGTH = 32;

export const urlVariableSchema = z.url({ protocol: /^https?$/ });

export const tokenVariableSchema = z.string().min(MINIMUM_TOKEN_LENGTH);

export const environmentSchema = z.object({
  HONE_URL: urlVariableSchema,
  HONE_TOKEN: tokenVariableSchema,
});

export const environmentSourceSchema = z.record(z.string(), z.string().optional());

export const requestContextSchema = z.custom<RequestContext>(
  (candidate) => candidate instanceof Object && "get" in candidate,
);

export const activeRequestSchema = z.custom<ActiveRequest>(
  (candidate) => candidate instanceof Object && "waitUntil" in candidate,
);

export type ActiveRequest = { waitUntil: WaitUntilFunction };
export type RequestContext = { get: () => ActiveRequest | undefined };

export type HoneEnvironment = z.infer<typeof environmentSchema>;
export type EnvironmentSource = z.infer<typeof environmentSourceSchema>;

export type FetchFunction = (url: string, init: RequestInit) => Promise<Response>;
export type WaitUntilFunction = (promise: Promise<boolean>) => void;
export type WarnFunction = (message: string) => void;
export type HandOverFunction = (spans: ReadableSpan[]) => void;

export type HoneDependencies = {
  environment: EnvironmentSource;
  fetch: FetchFunction;
  waitUntil: WaitUntilFunction;
  warn: WarnFunction;
};

export type SenderDependencies = {
  honeEnvironment: HoneEnvironment;
  fetch: FetchFunction;
  waitUntil: WaitUntilFunction;
};

export type CollectorState = {
  rootOfSpan: Map<string, string>;
  openRuns: Map<string, ReadableSpan[]>;
};
