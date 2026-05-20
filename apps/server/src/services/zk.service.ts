import { createHash, createHmac } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import type { ProofType } from "@ghostlink/shared";
import { db } from "../db/client";
import { groupMemberCommitments, groupMembers, groupRoots } from "../db/schema";
import { id, signCapabilityProof } from "./hash";

const scheme = "ghostlink-merkle-v1" as const;

type TreeLevel = string[];

type ZkProofPayload = {
  statement: string;
  disclosure: string[];
  proofHash: string;
  verifierSignature: string;
  expiresAt: string;
  zk: {
    scheme: typeof scheme;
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
};

function sha256(input: unknown) {
  return `0x${createHash("sha256").update(JSON.stringify(input)).digest("hex")}`;
}

function hmac(input: string) {
  const secret = process.env.PROOF_SIGNING_SECRET ?? "ghostlink-local-demo-proof-secret";
  return createHmac("sha256", secret).update(input).digest("hex");
}

function normalizeAddress(address: string) {
  return address.trim().toLowerCase();
}

function placeholderWitnessSecret(groupId: string, memberAddress: string) {
  return `server-placeholder:${hmac(`${scheme}:placeholder-witness:${groupId}:${normalizeAddress(memberAddress)}`)}`;
}

export function groupIdHash(groupId: string) {
  return sha256({ scheme, kind: "group-id", groupId });
}

export function witnessSecretHash(witnessSecret: string) {
  return sha256({ scheme, kind: "witness-secret", witnessSecret });
}

export function memberCommitment(groupId: string, memberAddress: string, witnessSecret: string) {
  return sha256({
    scheme,
    kind: "member-commitment",
    groupId,
    memberAddress: normalizeAddress(memberAddress),
    witnessSecret
  });
}

export function leafHash(commitment: string) {
  return sha256({ scheme, kind: "leaf", commitment });
}

function parentHash(left: string, right: string) {
  return sha256({ scheme, kind: "node", left, right });
}

function buildLevels(leaves: string[]) {
  if (leaves.length === 0) throw new Error("Cannot build a membership root without members");
  const levels: TreeLevel[] = [leaves];
  while (levels.at(-1)!.length > 1) {
    const current = levels.at(-1)!;
    const next: string[] = [];
    for (let index = 0; index < current.length; index += 2) {
      next.push(parentHash(current[index], current[index + 1] ?? current[index]));
    }
    levels.push(next);
  }
  return levels;
}

function buildPath(levels: TreeLevel[], leafIndex: number) {
  const pathElements: string[] = [];
  const pathIndices: number[] = [];
  let index = leafIndex;
  for (let level = 0; level < levels.length - 1; level += 1) {
    const nodes = levels[level];
    const isRight = index % 2 === 1;
    const siblingIndex = isRight ? index - 1 : index + 1;
    pathElements.push(nodes[siblingIndex] ?? nodes[index]);
    pathIndices.push(isRight ? 1 : 0);
    index = Math.floor(index / 2);
  }
  return { pathElements, pathIndices };
}

function latestRoot(groupId: string) {
  return db.select().from(groupRoots).where(eq(groupRoots.groupId, groupId)).orderBy(desc(groupRoots.version)).get();
}

function commitmentRows(groupId: string) {
  return db.select().from(groupMemberCommitments).where(eq(groupMemberCommitments.groupId, groupId)).all().sort((left, right) => left.commitment.localeCompare(right.commitment));
}

export function syncGroupCommitments(groupId: string, witnesses: Array<{ memberAddress: string; witnessSecret: string; source?: "client" | "server-placeholder" }> = []) {
  const members = db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId)).all();
  if (members.length === 0) return null;
  const witnessByAddress = new Map(witnesses.map((witness) => [normalizeAddress(witness.memberAddress), witness]));

  for (const member of members) {
    const normalized = normalizeAddress(member.memberAddress);
    const provided = witnessByAddress.get(normalized);
    const witnessSecret = provided?.witnessSecret ?? placeholderWitnessSecret(groupId, member.memberAddress);
    const source = provided?.source ?? "server-placeholder";
    const commitment = memberCommitment(groupId, member.memberAddress, witnessSecret);
    const secretHash = witnessSecretHash(witnessSecret);
    const existing = db
      .select()
      .from(groupMemberCommitments)
      .where(and(eq(groupMemberCommitments.groupId, groupId), eq(groupMemberCommitments.memberAddress, member.memberAddress)))
      .get();

    if (existing) {
      if (provided && existing.witnessSecretHash !== secretHash) {
        db.update(groupMemberCommitments)
          .set({
            commitment,
            leafHash: leafHash(commitment),
            witnessSecretHash: secretHash,
            witnessSource: source
          })
          .where(and(eq(groupMemberCommitments.groupId, groupId), eq(groupMemberCommitments.memberAddress, member.memberAddress)))
          .run();
      }
      continue;
    }

    db.insert(groupMemberCommitments)
      .values({
        id: id("cm"),
        groupId,
        memberAddress: member.memberAddress,
        commitment,
        leafHash: leafHash(commitment),
        witnessSecretHash: secretHash,
        witnessSource: source,
        createdAt: new Date().toISOString()
      })
      .run();
  }

  const rows = commitmentRows(groupId);
  const rootHash = buildLevels(rows.map((row) => row.leafHash)).at(-1)![0];
  const previous = latestRoot(groupId);
  if (previous?.rootHash === rootHash && previous.memberCount === rows.length) return previous;

  const root = {
    id: id("root"),
    groupId,
    rootHash,
    version: (previous?.version ?? 0) + 1,
    memberCount: rows.length,
    createdAt: new Date().toISOString()
  };
  db.insert(groupRoots).values(root).run();
  return root;
}

export function verifyMerklePath(input: { commitment: string; membershipRoot: string; pathElements: string[]; pathIndices: number[] }) {
  if (input.pathElements.length !== input.pathIndices.length) return false;
  let node = leafHash(input.commitment);
  for (let index = 0; index < input.pathElements.length; index += 1) {
    node = input.pathIndices[index] === 1 ? parentHash(input.pathElements[index], node) : parentHash(node, input.pathElements[index]);
  }
  return node === input.membershipRoot;
}

export function generateZkMembershipPayload(input: { requesterAddress: string; groupId: string; witnessSecret: string; expiresAt: string }): ZkProofPayload {
  const root = syncGroupCommitments(input.groupId, [{ memberAddress: input.requesterAddress, witnessSecret: input.witnessSecret, source: "client" }]);
  if (!root) throw new Error("Hidden group has no membership root");

  const requesterCommitment = memberCommitment(input.groupId, input.requesterAddress, input.witnessSecret);
  const membership = db
    .select()
    .from(groupMemberCommitments)
    .where(and(eq(groupMemberCommitments.groupId, input.groupId), eq(groupMemberCommitments.commitment, requesterCommitment)))
    .get();
  if (!membership) throw new Error("Requester is not a hidden group member");

  const rows = commitmentRows(input.groupId);
  const levels = buildLevels(rows.map((row) => row.leafHash));
  const leafIndex = rows.findIndex((row) => row.commitment === requesterCommitment);
  const { pathElements, pathIndices } = buildPath(levels, leafIndex);
  const publicGroupHash = groupIdHash(input.groupId);
  const nullifierHash = sha256({
    scheme,
    kind: "nullifier",
    groupId: input.groupId,
    commitment: requesterCommitment,
    witnessSecretHash: witnessSecretHash(input.witnessSecret)
  });
  const publicSignals = {
    groupIdHash: publicGroupHash,
    membershipRoot: root.rootHash,
    rootVersion: root.version,
    nullifierHash,
    proofType: "zk_group_member" as const,
    expiresAt: input.expiresAt
  };
  const proofHash = sha256({
    scheme,
    publicSignals,
    commitment: requesterCommitment,
    pathElements,
    pathIndices
  });
  const verifierSignature = signCapabilityProof({
    subject: `zk:${nullifierHash}`,
    proofType: "zk_group_member",
    proofHash,
    expiresAt: input.expiresAt
  });

  return {
    statement: "I know a private membership witness for this hidden group root without revealing my wallet or the member list.",
    disclosure: ["scheme", "group_root", "root_version", "group_id_hash", "nullifier_hash", "proof_type", "expires_at"],
    proofHash,
    verifierSignature,
    expiresAt: input.expiresAt,
    zk: {
      scheme,
      groupIdHash: publicGroupHash,
      membershipRoot: root.rootHash,
      rootVersion: root.version,
      commitment: requesterCommitment,
      nullifierHash,
      pathElements,
      pathIndices,
      publicSignals
    }
  };
}

export function verifyZkMembershipPayload(payload: ZkProofPayload) {
  if (payload.zk.scheme !== scheme) return false;
  const expectedHash = sha256({
    scheme,
    publicSignals: payload.zk.publicSignals,
    commitment: payload.zk.commitment,
    pathElements: payload.zk.pathElements,
    pathIndices: payload.zk.pathIndices
  });
  const expectedSignature = signCapabilityProof({
    subject: `zk:${payload.zk.nullifierHash}`,
    proofType: "zk_group_member",
    proofHash: payload.proofHash,
    expiresAt: payload.expiresAt
  });
  const root = db.select().from(groupRoots).where(eq(groupRoots.rootHash, payload.zk.membershipRoot)).get();
  return (
    payload.proofHash === expectedHash &&
    payload.zk.publicSignals.groupIdHash === payload.zk.groupIdHash &&
    payload.zk.publicSignals.membershipRoot === payload.zk.membershipRoot &&
    payload.zk.publicSignals.rootVersion === payload.zk.rootVersion &&
    payload.zk.publicSignals.nullifierHash === payload.zk.nullifierHash &&
    payload.zk.publicSignals.proofType === "zk_group_member" &&
    payload.zk.publicSignals.expiresAt === payload.expiresAt &&
    payload.verifierSignature === expectedSignature &&
    Boolean(root) &&
    verifyMerklePath({
      commitment: payload.zk.commitment,
      membershipRoot: payload.zk.membershipRoot,
      pathElements: payload.zk.pathElements,
      pathIndices: payload.zk.pathIndices
    })
  );
}
