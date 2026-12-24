import { createHash, timingSafeEqual } from "node:crypto";

const HASH_ALGORITHM = "sha256";

export function areSecretsEqual(first: string, second: string): boolean {
  return timingSafeEqual(hashSecret(first), hashSecret(second));
}

function hashSecret(secret: string): Buffer {
  return createHash(HASH_ALGORITHM).update(secret).digest();
}
