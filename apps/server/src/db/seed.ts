import { migrate, sqlite } from "./client";
import { createRelationship, acceptRelationship } from "../services/relationship.service";
import { createGroup, inviteGroupMember } from "../services/group.service";
import { generateProof } from "../services/proof.service";

migrate();

sqlite.exec(`
  DELETE FROM relationship_events;
  DELETE FROM proof_nullifiers;
  DELETE FROM proof_requests;
  DELETE FROM group_roots;
  DELETE FROM group_member_commitments;
  DELETE FROM group_members;
  DELETE FROM hidden_groups;
  DELETE FROM relationship_caps;
  DELETE FROM relationships;
`);

const alice = "0xA11CE00000000001";
const bob = "0xB0B0000000000002";
const cy = "0xC0DE000000000003";
const aliceWitnessSecret = "ghostlink-demo-alice-witness-secret-v1";
const bobWitnessSecret = "ghostlink-demo-bob-witness-secret-v1";
const cyWitnessSecret = "ghostlink-demo-cy-witness-secret-v1";

const trusted = await createRelationship({
  requesterAddress: alice,
  targetAddress: bob,
  relationshipType: "trusted",
  trustScore: 91,
  note: "Hackathon builder trust edge"
});
await acceptRelationship(trusted.id, bob);

const research = await createRelationship({
  requesterAddress: alice,
  targetAddress: cy,
  relationshipType: "research",
  trustScore: 76,
  note: "Selective research collaboration"
});
await acceptRelationship(research.id, cy);

const group = await createGroup({
  ownerAddress: alice,
  name: "Builder Circle",
  ownerWitnessSecret: aliceWitnessSecret,
  metadata: { scope: "Sui Overflow 2026", visibility: "hidden" }
});
inviteGroupMember(group.id, { memberAddress: bob, role: "admin", witnessSecret: bobWitnessSecret });
inviteGroupMember(group.id, { memberAddress: cy, role: "member", witnessSecret: cyWitnessSecret });

await generateProof({
  requesterAddress: alice,
  groupId: group.id,
  witnessSecret: aliceWitnessSecret
});

console.log("GhostLink demo database seeded.");
