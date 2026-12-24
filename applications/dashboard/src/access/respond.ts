import { NextResponse } from "next/server";

import {
  BASIC_CHALLENGE,
  NO_STORE,
  UNAUTHORIZED_MESSAGE,
  UNAVAILABLE_MESSAGE,
} from "@/access/messages";
import type { AccessDecision } from "@/access/schema";

export function respondToDecision(decision: AccessDecision): NextResponse {
  if (decision === "allowed") {
    return NextResponse.next();
  }

  if (decision === "unauthorized") {
    return new NextResponse(UNAUTHORIZED_MESSAGE, {
      status: 401,
      headers: { "WWW-Authenticate": BASIC_CHALLENGE, "Cache-Control": NO_STORE },
    });
  }

  return new NextResponse(UNAVAILABLE_MESSAGE, {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": NO_STORE },
  });
}
