module ghostlink::protocol;

use sui::clock::{Self, Clock};
use sui::event;

const ENotParticipant: u64 = 0;
const ENotOwner: u64 = 1;
const EInvalidTrustScore: u64 = 2;

public struct Relationship has key, store {
    id: UID,
    member_a: address,
    member_b: address,
    relationship_type: u8,
    trust_score: u64,
    metadata_hash: vector<u8>,
    created_at: u64,
}

public struct RelationshipCap has key, store {
    id: UID,
    relationship_id: ID,
    owner: address,
    capability_type: u8,
    created_at: u64,
}

public struct HiddenGroup has key, store {
    id: UID,
    owner: address,
    group_name_hash: vector<u8>,
    metadata_hash: vector<u8>,
    created_at: u64,
}

public struct GroupMember has key, store {
    id: UID,
    group_id: ID,
    member: address,
    role: u8,
    created_at: u64,
}

public struct MembershipProof has key, store {
    id: UID,
    owner: address,
    proof_type: u8,
    proof_hash: vector<u8>,
    root_hash: vector<u8>,
    nullifier_hash: vector<u8>,
    created_at: u64,
}

public struct RelationshipCreated has copy, drop {
    relationship_id: ID,
    member_a: address,
    member_b: address,
    relationship_type: u8,
}

public struct RelationshipAccepted has copy, drop {
    relationship_id: ID,
    accepter: address,
}

public struct HiddenGroupCreated has copy, drop {
    group_id: ID,
    owner: address,
}

public struct GroupMemberAdded has copy, drop {
    group_id: ID,
    member: address,
    role: u8,
}

public struct MembershipProofGenerated has copy, drop {
    proof_id: ID,
    owner: address,
    proof_type: u8,
}

public struct RelationshipRecorded has copy, drop {
    relationship_id: ID,
    member_a: address,
    member_b: address,
    relationship_type: u8,
}

public struct HiddenGroupRecorded has copy, drop {
    group_id: ID,
    owner: address,
}

public struct MembershipProofRecorded has copy, drop {
    proof_id: ID,
    owner: address,
    proof_type: u8,
}

entry fun create_relationship(
    member_b: address,
    relationship_type: u8,
    trust_score: u64,
    metadata_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(trust_score <= 100, EInvalidTrustScore);
    let member_a = ctx.sender();
    let relationship = Relationship {
        id: object::new(ctx),
        member_a,
        member_b,
        relationship_type,
        trust_score,
        metadata_hash,
        created_at: clock::timestamp_ms(clock),
    };
    let relationship_id = object::id(&relationship);
    event::emit(RelationshipCreated { relationship_id, member_a, member_b, relationship_type });
    transfer::public_transfer(relationship, member_a);
}

entry fun accept_relationship(
    relationship: &Relationship,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let accepter = ctx.sender();
    assert!(relationship.member_b == accepter, ENotParticipant);
    let relationship_id = object::id(relationship);
    let cap_a = RelationshipCap {
        id: object::new(ctx),
        relationship_id,
        owner: relationship.member_a,
        capability_type: 0,
        created_at: clock::timestamp_ms(clock),
    };
    let cap_b = RelationshipCap {
        id: object::new(ctx),
        relationship_id,
        owner: relationship.member_b,
        capability_type: 0,
        created_at: clock::timestamp_ms(clock),
    };
    transfer::public_transfer(cap_a, relationship.member_a);
    transfer::public_transfer(cap_b, relationship.member_b);
    event::emit(RelationshipAccepted { relationship_id, accepter });
}

entry fun create_hidden_group(
    group_name_hash: vector<u8>,
    metadata_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let owner = ctx.sender();
    let group = HiddenGroup {
        id: object::new(ctx),
        owner,
        group_name_hash,
        metadata_hash,
        created_at: clock::timestamp_ms(clock),
    };
    let group_id = object::id(&group);
    event::emit(HiddenGroupCreated { group_id, owner });
    transfer::public_transfer(group, owner);
}

entry fun add_group_member(
    group: &HiddenGroup,
    member: address,
    role: u8,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(group.owner == ctx.sender(), ENotOwner);
    let membership = GroupMember {
        id: object::new(ctx),
        group_id: object::id(group),
        member,
        role,
        created_at: clock::timestamp_ms(clock),
    };
    event::emit(GroupMemberAdded { group_id: object::id(group), member, role });
    transfer::public_transfer(membership, member);
}

entry fun generate_membership_proof(
    cap: &RelationshipCap,
    proof_type: u8,
    proof_hash: vector<u8>,
    root_hash: vector<u8>,
    nullifier_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(cap.owner == ctx.sender(), ENotParticipant);
    let owner = ctx.sender();
    let proof = MembershipProof {
        id: object::new(ctx),
        owner,
        proof_type,
        proof_hash,
        root_hash,
        nullifier_hash,
        created_at: clock::timestamp_ms(clock),
    };
    event::emit(MembershipProofGenerated { proof_id: object::id(&proof), owner, proof_type });
    transfer::public_transfer(proof, owner);
}

entry fun record_relationship(
    member_a: address,
    member_b: address,
    relationship_type: u8,
    trust_score: u64,
    metadata_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(trust_score <= 100, EInvalidTrustScore);
    let relationship = Relationship {
        id: object::new(ctx),
        member_a,
        member_b,
        relationship_type,
        trust_score,
        metadata_hash,
        created_at: clock::timestamp_ms(clock),
    };
    let relationship_id = object::id(&relationship);
    let cap_a = RelationshipCap {
        id: object::new(ctx),
        relationship_id,
        owner: member_a,
        capability_type: 0,
        created_at: clock::timestamp_ms(clock),
    };
    let cap_b = RelationshipCap {
        id: object::new(ctx),
        relationship_id,
        owner: member_b,
        capability_type: 0,
        created_at: clock::timestamp_ms(clock),
    };
    transfer::public_transfer(cap_a, member_a);
    transfer::public_transfer(cap_b, member_b);
    event::emit(RelationshipRecorded { relationship_id, member_a, member_b, relationship_type });
    transfer::public_transfer(relationship, member_a);
}

entry fun record_hidden_group(
    owner: address,
    group_name_hash: vector<u8>,
    metadata_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let group = HiddenGroup {
        id: object::new(ctx),
        owner,
        group_name_hash,
        metadata_hash,
        created_at: clock::timestamp_ms(clock),
    };
    let group_id = object::id(&group);
    event::emit(HiddenGroupRecorded { group_id, owner });
    transfer::public_transfer(group, owner);
}

entry fun record_membership_proof(
    owner: address,
    proof_type: u8,
    proof_hash: vector<u8>,
    root_hash: vector<u8>,
    nullifier_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let proof = MembershipProof {
        id: object::new(ctx),
        owner,
        proof_type,
        proof_hash,
        root_hash,
        nullifier_hash,
        created_at: clock::timestamp_ms(clock),
    };
    event::emit(MembershipProofRecorded { proof_id: object::id(&proof), owner, proof_type });
    transfer::public_transfer(proof, owner);
}

public fun members(relationship: &Relationship): (address, address) {
    (relationship.member_a, relationship.member_b)
}

public fun trust_score(relationship: &Relationship): u64 {
    relationship.trust_score
}

public fun group_owner(group: &HiddenGroup): address {
    group.owner
}
