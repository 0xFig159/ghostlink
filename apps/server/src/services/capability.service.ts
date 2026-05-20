import type { CapabilityType, RelationshipCap } from "@ghostlink/shared";
import { eq } from "drizzle-orm";
import { db } from "../db/client";
import { relationshipCaps } from "../db/schema";
import { id, now } from "./hash";
import { recordEvent } from "./event.service";

function toCap(row: typeof relationshipCaps.$inferSelect): RelationshipCap {
  return {
    id: row.id,
    relationshipId: row.relationshipId,
    ownerAddress: row.ownerAddress,
    capabilityType: row.capabilityType as CapabilityType,
    createdAt: row.createdAt ?? now()
  };
}

export async function grantRelationshipCaps(relationshipId: string, owners: string[]) {
  const caps: RelationshipCap[] = [];
  for (const owner of owners) {
    for (const capabilityType of ["proof_generation", "access_unlock", "relationship_verify", "group_entry"] as const) {
      const cap = {
        id: id("cap"),
        relationshipId,
        ownerAddress: owner,
        capabilityType,
        createdAt: now()
      };
      db.insert(relationshipCaps).values(cap).run();
      caps.push(toCap(cap));
      await recordEvent({ eventType: "CapabilityGranted", relationshipId, payload: { owner, capabilityType } });
    }
  }
  return caps;
}

export function listCaps(ownerAddress?: string) {
  const rows = ownerAddress
    ? db.select().from(relationshipCaps).where(eq(relationshipCaps.ownerAddress, ownerAddress)).all()
    : db.select().from(relationshipCaps).all();
  return rows.map(toCap);
}
