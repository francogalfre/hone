import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { describe, expect, test } from "bun:test";

const MODULE_URL = new URL("../../module/nearest.wasm", import.meta.url);
const CHECKSUM_URL = new URL("../../module/checksum.txt", import.meta.url);

describe("the committed nearest module", () => {
  test("has the SHA-256 recorded in checksum.txt", () => {
    const digest = createHash("sha256").update(readFileSync(MODULE_URL)).digest("hex");

    expect(digest).toBe(readFileSync(CHECKSUM_URL, "utf8").trim());
  });
});
