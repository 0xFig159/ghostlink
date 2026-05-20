import { eq } from "drizzle-orm";
import type { GroupMember, HiddenGroup } from "@ghostlink/shared";
import { db } from "../db/client";
import { groupMembers, hiddenGroups } from "../db/schema";
import { recordEvent } from "./event.service";
import { hashMetadata, id, now } from "./hash";
import { suiService } from "./sui.service";
import { syncGroupCommitments } from "./zk.service";

function toMember(row: typeof groupMembers.$inferSelect): GroupMember {
  return {
    id: row.id,
    groupId: row.groupId,
    memberAddress: row.memberAddress,
    role: row.role as GroupMember["role"],
    joinedAt: row.joinedAt ?? now()
  };
}

function toGroup(row: typeof hiddenGroups.$inferSelect): HiddenGroup {
  const memberCount = db.select().from(groupMembers).where(eq(groupMembers.groupId, row.id)).all().length;
  return {
    id: row.id,
    suiObjectId: row.suiObjectId ?? null,
    ownerAddress: row.ownerAddress,
    groupNameHash: row.groupNameHash,
    displayName: row.displayName,
    metadataHash: row.metadataHash,
    visibility: row.visibility as HiddenGroup["visibility"],
    createdAt: row.createdAt ?? now(),
    memberCount
  };
}

export async function createGroup(input: { ownerAddress: string; name: string; metadata?: Record<string, unknown>; ownerWitnessSecret?: string }) {
  const row = {
    id: id("grp"),
    suiObjectId: null,
    ownerAddress: input.ownerAddress,
    groupNameHash: hashMetadata(input.name),
    displayName: input.name,
    metadataHash: hashMetadata(input.metadata ?? { purpose: "hidden-circle" }),
    visibility: "hidden",
    createdAt: now()
  };
  const object = await suiService.recordObject("group", row);
  db.insert(hiddenGroups).values({ ...row, suiObjectId: object.objectId }).run();
  db.insert(groupMembers).values({
    id: id("mem"),
    groupId: row.id,
    memberAddress: input.ownerAddress,
    role: "owner",
    joinedAt: now()
  }).run();
  syncGroupCommitments(row.id, input.ownerWitnessSecret ? [{ memberAddress: input.ownerAddress, witnessSecret: input.ownerWitnessSecret, source: "client" }] : []);
  await recordEvent({ eventType: "GroupCreated", groupId: row.id, payload: { nameHash: row.groupNameHash, sui: object } });
  return getGroup(row.id);
}

export function inviteGroupMember(groupId: string, input: { memberAddress: string; role: GroupMember["role"]; witnessSecret?: string }) {
  getGroup(groupId);
  const row = {
    id: id("mem"),
    groupId,
    memberAddress: input.memberAddress,
    role: input.role,
    joinedAt: now()
  };
  db.insert(groupMembers).values(row).onConflictDoNothing().run();
  syncGroupCommitments(groupId, input.witnessSecret ? [{ memberAddress: input.memberAddress, witnessSecret: input.witnessSecret, source: "client" }] : []);
  void recordEvent({ eventType: "CapabilityGranted", groupId, payload: { member: input.memberAddress, role: input.role } });
  return toMember(row);
}

export function getGroup(groupId: string) {
  const group = db.select().from(hiddenGroups).where(eq(hiddenGroups.id, groupId)).get();
  if (!group) throw new Error("Hidden group not found");
  return toGroup(group);
}

export function listGroups() {
  return db.select().from(hiddenGroups).all().map(toGroup);
}

export function listGroupMembers(groupId: string) {
  return db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId)).all().map(toMember);
}

export function listAllGroupMembers() {
  return db.select().from(groupMembers).all().map(toMember);
}
