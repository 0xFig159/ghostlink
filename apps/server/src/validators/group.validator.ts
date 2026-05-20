import { z } from "zod";
import { walletAddress } from "./relationship.validator";

export const createGroupSchema = z.object({
  ownerAddress: walletAddress.default("0xA11CE00000000001"),
  name: z.string().min(2).max(64),
  ownerWitnessSecret: z.string().min(16).optional(),
  metadata: z.record(z.unknown()).optional()
});

export const inviteGroupMemberSchema = z.object({
  memberAddress: walletAddress,
  witnessSecret: z.string().min(16).optional(),
  role: z.enum(["admin", "member", "viewer"]).default("member")
});
