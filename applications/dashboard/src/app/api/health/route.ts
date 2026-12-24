const HEALTH_STATUS = "ok";

export function GET(): Response {
  return Response.json({ status: HEALTH_STATUS });
}
