import { z } from "zod";

export const walletAddress = z.string().regex(/^0x[a-fA-F0-9]{8,64}$/, "expected a Sui-style 0x address");

export const createRelationshipSchema = z.object({
  requesterAddress: walletAddress.default("0xA11CE00000000001"),
  targetAddress: walletAddress,
  relationshipType: z.enum(["trusted", "friend", "guild", "research", "anonymous", "verified"]).default("trusted"),
  trustScore: z.number().int().min(1).max(100).default(82),
  note: z.string().max(280).optional()
});

export const acceptRelationshipSchema = z.object({
  accepterAddress: walletAddress.default("0xB0B0000000000002")
});
