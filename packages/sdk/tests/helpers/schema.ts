import type { OpenTelemetry } from "@ai-sdk/otel";

import type { HoneDependencies } from "@hone/sdk/register/schema";

import type { Tracer } from "@opentelemetry/api";
import type { ReadableSpan } from "@opentelemetry/sdk-trace-base";

export type IngestBehavior = "accepting" | "failing" | "hanging";

export type ReceivedRequest = {
  authorization: string | null;
  path: string;
  body: string;
};

export type IngestServer = {
  url: string;
  requests: ReceivedRequest[];
  stop: () => void;
};

export type RecordingTracer = {
  tracer: Tracer;
  handedOver: ReadableSpan[][];
};

export type MockAgentOptions = {
  integration: OpenTelemetry | undefined;
  prompt: string;
  conversationId: string;
};

export type FetchCall = {
  url: string;
  authorization: string | null;
  body: string;
};

export type TestDependencies = {
  dependencies: HoneDependencies;
  deliveries: Promise<boolean>[];
  warnings: string[];
};
