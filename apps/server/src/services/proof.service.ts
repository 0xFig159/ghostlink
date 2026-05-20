import { eq } from "drizzle-orm";
import type { MembershipProof } from "@ghostlink/shared";
import { db, sqlite } from "../db/client";
import { proofNullifiers, proofRequests } from "../db/schema";
import { recordEvent } from "./event.service";
import { id, now } from "./hash";
import { suiService } from "./sui.service";
import { generateZkMembershipPayload, verifyZkMembershipPayload } from "./zk.service";

function toProof(row: typeof proofRequests.$inferSelect): MembershipProof {
  return {
    id: row.id,
    requesterAddress: row.requesterAddress,
    proofType: "zk_group_member",
    proofPayload: JSON.parse(row.proofPayloadJson),
    createdAt: row.createdAt ?? now()
  };
}

export async function generateProof(input: { requesterAddress: string; groupId: string; witnessSecret: string }) {
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
  const payload = generateZkMembershipPayload({
    requesterAddress: input.requesterAddress,
    groupId: input.groupId,
    witnessSecret: input.witnessSecret,
    expiresAt
  });

  const object = await suiService.recordObject("proof", {
    ownerAddress: input.requesterAddress,
    proofType: "zk_group_member",
    proofHash: payload.proofHash,
    rootHash: payload.zk.membershipRoot,
    nullifierHash: payload.zk.nullifierHash
  });
  const proofPayload = { ...payload, suiObjectId: object.objectId };
  const row = {
    id: id("proof"),
    requesterAddress: input.requesterAddress,
    proofType: "zk_group_member",
    proofPayloadJson: JSON.stringify(proofPayload),
    createdAt: now()
  };
  db.insert(proofRequests).values(row).run();
  await recordEvent({
    eventType: "ProofGenerated",
    groupId: input.groupId,
    payload: {
      scheme: payload.zk.scheme,
      proofHash: payload.proofHash,
      membershipRoot: payload.zk.membershipRoot,
      rootVersion: payload.zk.rootVersion,
      nullifierHash: payload.zk.nullifierHash,
      sui: object
    }
  });
  return toProof(row);
}

export function verifyProof(input: { proofHash: string; verifierSignature: string }) {
  const result = sqlite.transaction(() => {
    const proof = db.select().from(proofRequests).all().map(toProof).find((item) => item.proofPayload.proofHash === input.proofHash);
    const replay = proof ? db.select().from(proofNullifiers).where(eq(proofNullifiers.nullifierHash, proof.proofPayload.zk.nullifierHash)).get() : null;
    const valid = Boolean(
      proof &&
        proof.proofPayload.verifierSignature === input.verifierSignature &&
        new Date(proof.proofPayload.expiresAt) > new Date() &&
        !replay &&
        verifyZkMembershipPayload(proof.proofPayload)
    );
    if (valid && proof) {
      db.insert(proofNullifiers)
        .values({
          id: id("nul"),
          groupIdHash: proof.proofPayload.zk.groupIdHash,
          nullifierHash: proof.proofPayload.zk.nullifierHash,
          proofHash: proof.proofPayload.proofHash,
          spentAt: now()
        })
        .run();
    }
    return { proof, replay, valid };
  })();
  return {
    valid: result.valid,
    unlocked: result.valid,
    proof: result.proof,
    message: result.valid
      ? "ZK membership proof verified. Access unlocked without revealing the wallet or member list."
      : result.replay
        ? "Proof nullifier has already been used."
        : "Proof could not be verified."
  };
}

export function listProofs() {
  return db.select().from(proofRequests).all().map(toProof);
}
