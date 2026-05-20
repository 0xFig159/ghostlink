# Judge Q&A

## Is this a social app?

No. GhostLink is protocol infrastructure. The demo UI visualizes relationships, but the product thesis is a private relationship layer that other Sui apps can use for access control, private communities, and trust-gated workflows.

## What makes it Sui-native?

The core primitives are Sui objects: relationships, relationship capabilities, hidden groups, group members, and proof records. This maps directly to Sui's object-centric model and capability-oriented design.

## What is private in the MVP?

The proof does not reveal the full member list, relationship graph, or private witness secret. The verifier sees public signals: group hash, root, nullifier, proof type, and expiry.

## Is this a full zk-SNARK?

The running MVP uses a Merkle membership proof with client-side witness secrets and nullifier replay protection. A Circom circuit is included as the SNARK replacement target. The API and public signal shape were designed so the verifier can be swapped without changing the product flow.

## Why not just use NFTs or badges?

Badges expose identity and membership too directly. GhostLink models membership as private proof capability, not as a public collectible.

## What can developers build on top?

- Private DAO areas
- Investor syndicates
- Builder circles
- Research groups
- Trust-gated events
- Access control for apps without public allowlists
- Anonymous reputation systems

## What is on testnet?

The Move package is deployed to Sui testnet:

```text
0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325
```

The API has written real hidden group and proof objects to testnet:

```text
HiddenGroup: 0x8e7f75f6cc1bbfb61c54327041b95712181c0af52d0e8d17cd577f531f211114
MembershipProof: 0x9204188818f9d5cb1ad370c50566e2b9e940080a5c1f213d504bd2200afe3c51
```

## What would you build next?

1. Production SNARK verifier.
2. Encrypted metadata storage.
3. Group invitation acceptance flow.
4. App SDK for Sui builders.
5. Onchain registry for proof verifier keys.
