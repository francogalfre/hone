import { HEALTH_STATUS } from "@/app/api/health/status";

export function GET(): Response {
  return Response.json({ status: HEALTH_STATUS });
}
