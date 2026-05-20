import { eq } from "drizzle-orm";
import type { Relationship } from "@ghostlink/shared";
import { db } from "../db/client";
import { relationships } from "../db/schema";
import { grantRelationshipCaps } from "./capability.service";
import { recordEvent } from "./event.service";
import { hashMetadata, id, now } from "./hash";
import { suiService } from "./sui.service";

function toRelationship(row: typeof relationships.$inferSelect): Relationship {
  return {
    id: row.id,
    suiObjectId: row.suiObjectId ?? null,
    memberA: row.memberA,
    memberB: row.memberB,
    relationshipType: row.relationshipType as Relationship["relationshipType"],
    visibility: row.visibility as Relationship["visibility"],
    trustScore: row.trustScore ?? 50,
    metadataHash: row.metadataHash,
    status: row.status as Relationship["status"],
    createdAt: row.createdAt ?? now()
  };
}

export async function createRelationship(input: {
  requesterAddress: string;
  targetAddress: string;
  relationshipType: Relationship["relationshipType"];
  trustScore: number;
  note?: string;
}) {
  const row = {
    id: id("rel"),
    suiObjectId: null,
    memberA: input.requesterAddress,
    memberB: input.targetAddress,
    relationshipType: input.relationshipType,
    visibility: "private",
    trustScore: input.trustScore,
    metadataHash: hashMetadata({ type: input.relationshipType, note: input.note }),
    status: "pending",
    createdAt: now()
  };
  db.insert(relationships).values(row).run();
  await recordEvent({ eventType: "RelationshipCreated", relationshipId: row.id, payload: { target: input.targetAddress } });
  return toRelationship(row);
}

export async function acceptRelationship(relationshipId: string, accepterAddress: string) {
  const relationship = db.select().from(relationships).where(eq(relationships.id, relationshipId)).get();
  if (!relationship) throw new Error("Relationship not found");
  if (relationship.memberB.toLowerCase() !== accepterAddress.toLowerCase()) {
    throw new Error("Only the invited wallet can accept this relationship");
  }
  const object = await suiService.recordObject("relationship", relationship);
  db.update(relationships)
    .set({ status: "active", suiObjectId: object.objectId })
    .where(eq(relationships.id, relationshipId))
    .run();
  await grantRelationshipCaps(relationshipId, [relationship.memberA, relationship.memberB]);
  await recordEvent({ eventType: "InvitationAccepted", relationshipId, payload: { accepterAddress, sui: object } });
  return getRelationship(relationshipId);
}

export function getRelationship(relationshipId: string) {
  const relationship = db.select().from(relationships).where(eq(relationships.id, relationshipId)).get();
  if (!relationship) throw new Error("Relationship not found");
  return toRelationship(relationship);
}

export function listRelationships() {
  return db.select().from(relationships).all().map(toRelationship);
}
