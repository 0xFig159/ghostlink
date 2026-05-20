export type RelationshipType = "trusted" | "friend" | "guild" | "research" | "anonymous" | "verified";
export type Visibility = "private" | "hidden" | "revealed";
export type CapabilityType = "proof_generation" | "access_unlock" | "relationship_verify" | "group_entry";
export type GroupRole = "owner" | "admin" | "member" | "viewer";
export type ProofType = "zk_group_member";
export type EventType =
  | "RelationshipCreated"
  | "GroupCreated"
  | "CapabilityGranted"
  | "ProofGenerated"
  | "InvitationAccepted"
  | "AccessUnlocked";

export interface Relationship {
  id: string;
  suiObjectId: string | null;
  memberA: string;
  memberB: string;
  relationshipType: RelationshipType;
  visibility: Visibility;
  trustScore: number;
  metadataHash: string;
  status: "pending" | "active";
  createdAt: string;
}

export interface RelationshipCap {
  id: string;
  relationshipId: string;
  ownerAddress: string;
  capabilityType: CapabilityType;
  createdAt: string;
}

export interface HiddenGroup {
  id: string;
  suiObjectId: string | null;
  ownerAddress: string;
  groupNameHash: string;
  displayName: string;
  metadataHash: string;
  visibility: Visibility;
  createdAt: string;
  memberCount: number;
}

export interface GroupMember {
  id: string;
  groupId: string;
  memberAddress: string;
  role: GroupRole;
  joinedAt: string;
}

export interface MembershipProof {
  id: string;
  requesterAddress: string;
  proofType: ProofType;
  proofPayload: {
    statement: string;
    disclosure: string[];
    proofHash: string;
    verifierSignature: string;
    expiresAt: string;
    zk: {
      scheme: "ghostlink-merkle-v1";
      groupIdHash: string;
      membershipRoot: string;
      rootVersion: number;
      commitment: string;
      nullifierHash: string;
      pathElements: string[];
      pathIndices: number[];
      publicSignals: {
        groupIdHash: string;
        membershipRoot: string;
        rootVersion: number;
        nullifierHash: string;
        proofType: ProofType;
        expiresAt: string;
      };
    };
    suiObjectId?: string | null;
  };
  createdAt: string;
}

export interface RelationshipEvent {
  id: string;
  relationshipId: string | null;
  groupId: string | null;
  eventType: EventType;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface DashboardSnapshot {
  relationships: Relationship[];
  caps: RelationshipCap[];
  groups: HiddenGroup[];
  members: GroupMember[];
  proofs: MembershipProof[];
  events: RelationshipEvent[];
}

export interface GraphNode {
  id: string;
  label: string;
  kind: "wallet" | "relationship" | "group" | "proof";
  hidden?: boolean;
  trustScore?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  private: boolean;
}
