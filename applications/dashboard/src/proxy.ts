import type { NextRequest, NextResponse } from "next/server";

import { decideAccess, respondToDecision } from "@/lib/access";

export function proxy(request: NextRequest): NextResponse {
  const decision = decideAccess({
    pathname: request.nextUrl.pathname,
    authorizationHeader: request.headers.get("authorization"),
    password: process.env.HONE_PASSWORD,
  });

  return respondToDecision(decision);
}
