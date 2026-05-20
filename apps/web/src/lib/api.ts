import type { DashboardSnapshot, HiddenGroup, MembershipProof, Relationship, RelationshipCap, RelationshipEvent } from "@ghostlink/shared";
import { API_BASE_URL } from "./constants";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "content-type": "application/json", ...init?.headers },
    ...init
  });
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? response.statusText);
  return response.json() as Promise<T>;
}

export const api = {
  snapshot: () => request<DashboardSnapshot>("/api/snapshot"),
  createRelationship: (body: { requesterAddress: string; targetAddress: string; relationshipType: string; trustScore: number; note?: string }) =>
    request<{ relationship: Relationship }>("/api/relationships", { method: "POST", body: JSON.stringify(body) }),
  acceptRelationship: (id: string, accepterAddress: string) =>
    request<{ relationship: Relationship }>(`/api/relationships/${id}/accept`, { method: "POST", body: JSON.stringify({ accepterAddress }) }),
  createGroup: (body: { ownerAddress: string; name: string; ownerWitnessSecret?: string }) =>
    request<{ group: HiddenGroup }>("/api/groups", { method: "POST", body: JSON.stringify(body) }),
  inviteMember: (id: string, body: { memberAddress: string; role: string; witnessSecret?: string }) =>
    request(`/api/groups/${id}/invite`, { method: "POST", body: JSON.stringify(body) }),
  generateProof: (body: { requesterAddress: string; groupId: string; witnessSecret: string }) =>
    request<{ proof: MembershipProof }>("/api/proofs/generate", { method: "POST", body: JSON.stringify(body) }),
  generateZkProof: (body: { requesterAddress: string; groupId: string; witnessSecret: string }) =>
    request<{ proof: MembershipProof }>("/api/proofs/zk/generate", { method: "POST", body: JSON.stringify(body) }),
  verifyProof: (body: { proofHash: string; verifierSignature: string }) =>
    request<{ valid: boolean; unlocked: boolean; message: string; proof?: MembershipProof }>("/api/proofs/verify", { method: "POST", body: JSON.stringify(body) }),
  streamUrl: `${API_BASE_URL}/api/events/stream`
};

export type SnapshotShape = DashboardSnapshot & {
  caps: RelationshipCap[];
  events: RelationshipEvent[];
};
