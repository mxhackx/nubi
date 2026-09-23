import crypto from "crypto";

export function generatePasswordlessCode(): string {
  return crypto
    .randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");
}

export function hashPasswordlessCode(
  code: string
): string {
  return crypto
    .createHash("sha256")
    .update(code)
    .digest("hex");
}