import { handleGithubWebhook } from "@/controllers/webhook";
import { readWebhookSecret } from "@/lib/environment";

export function POST(request: Request): Promise<Response> {
  return handleGithubWebhook(request, readWebhookSecret(process.env));
}
