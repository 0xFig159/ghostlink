import { createHash, createHmac } from "node:crypto";

export function hashMetadata(input: unknown) {
  return `0x${createHash("sha256").update(JSON.stringify(input)).digest("hex")}`;
}

export function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 18)}`;
}

export function now() {
  return new Date().toISOString();
}

export function signCapabilityProof(input: { subject: string; proofType: string; proofHash: string; expiresAt: string }) {
  const secret = process.env.PROOF_SIGNING_SECRET ?? "ghostlink-local-demo-proof-secret";
  return `hmac-sha256:${createHmac("sha256", secret).update(JSON.stringify(input)).digest("hex")}`;
}
