import { z } from "zod";
import { walletAddress } from "./relationship.validator";

export const generateProofSchema = z.object({
  requesterAddress: walletAddress.default("0xA11CE00000000001"),
  groupId: z.string().min(1),
  witnessSecret: z.string().min(16)
});

export const generateZkProofSchema = generateProofSchema;

export const verifyProofSchema = z.object({
  proofHash: z.string().min(8),
  verifierSignature: z.string().min(8)
});
