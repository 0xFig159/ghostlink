import { integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const relationships = sqliteTable("relationships", {
  id: text("id").primaryKey(),
  suiObjectId: text("sui_object_id"),
  memberA: text("member_a").notNull(),
  memberB: text("member_b").notNull(),
  relationshipType: text("relationship_type").notNull(),
  visibility: text("visibility").default("private"),
  trustScore: integer("trust_score").default(50),
  metadataHash: text("metadata_hash").notNull(),
  status: text("status").default("pending"),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});

export const relationshipCaps = sqliteTable("relationship_caps", {
  id: text("id").primaryKey(),
  relationshipId: text("relationship_id").notNull(),
  ownerAddress: text("owner_address").notNull(),
  capabilityType: text("capability_type").notNull(),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});

export const hiddenGroups = sqliteTable("hidden_groups", {
  id: text("id").primaryKey(),
  suiObjectId: text("sui_object_id"),
  ownerAddress: text("owner_address").notNull(),
  groupNameHash: text("group_name_hash").notNull(),
  displayName: text("display_name").notNull(),
  metadataHash: text("metadata_hash").notNull(),
  visibility: text("visibility").default("hidden"),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});

export const groupMembers = sqliteTable(
  "group_members",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id").notNull(),
    memberAddress: text("member_address").notNull(),
    role: text("role").default("member"),
    joinedAt: text("joined_at").default("CURRENT_TIMESTAMP")
  },
  (table) => [unique().on(table.groupId, table.memberAddress)]
);

export const groupMemberCommitments = sqliteTable(
  "group_member_commitments",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id").notNull(),
    memberAddress: text("member_address").notNull(),
    commitment: text("commitment").notNull(),
    leafHash: text("leaf_hash").notNull(),
    witnessSecretHash: text("witness_secret_hash").notNull(),
    witnessSource: text("witness_source").notNull(),
    createdAt: text("created_at").default("CURRENT_TIMESTAMP")
  },
  (table) => [unique().on(table.groupId, table.memberAddress), unique().on(table.commitment)]
);

export const groupRoots = sqliteTable("group_roots", {
  id: text("id").primaryKey(),
  groupId: text("group_id").notNull(),
  rootHash: text("root_hash").notNull(),
  version: integer("version").notNull(),
  memberCount: integer("member_count").notNull(),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});

export const proofNullifiers = sqliteTable(
  "proof_nullifiers",
  {
    id: text("id").primaryKey(),
    groupIdHash: text("group_id_hash").notNull(),
    nullifierHash: text("nullifier_hash").notNull(),
    proofHash: text("proof_hash").notNull(),
    spentAt: text("spent_at").default("CURRENT_TIMESTAMP")
  },
  (table) => [unique().on(table.nullifierHash)]
);

export const proofRequests = sqliteTable("proof_requests", {
  id: text("id").primaryKey(),
  requesterAddress: text("requester_address").notNull(),
  proofType: text("proof_type").notNull(),
  proofPayloadJson: text("proof_payload_json").notNull(),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});

export const relationshipEvents = sqliteTable("relationship_events", {
  id: text("id").primaryKey(),
  relationshipId: text("relationship_id"),
  groupId: text("group_id"),
  eventType: text("event_type").notNull(),
  payloadJson: text("payload_json").notNull(),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP")
});
