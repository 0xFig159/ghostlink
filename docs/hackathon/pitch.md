# GhostLink Pitch

## 30-second Pitch

Web3 identity is too public. Wallets expose transactions, social apps expose followers, and relationship badges expose exactly the graph users may want to keep private.

GhostLink is a private relationship protocol for Sui. Users create invisible relationship objects, form hidden groups, and prove membership without exposing their wallet, member list, or social graph. It uses Sui objects for relationships, capabilities, groups, and proof records, plus Merkle membership roots and nullifiers for selective disclosure.

GhostLink turns private trust into programmable infrastructure.

## 90-second Pitch

Today, onchain identity is mostly public: wallet addresses, public badges, public follows, public communities. But real trust is contextual and often private. Investor groups, builder circles, research teams, DAO core contributors, and alpha communities do not always want to publish their social graph.

GhostLink solves this by making relationships first-class Sui objects. A relationship can create capabilities. Capabilities can unlock hidden groups. Hidden groups can issue membership proofs. The proof reveals only the group root, group hash, nullifier, and verifier signature. It does not reveal the wallet address or full membership graph.

The MVP is running on Sui testnet. We deployed the Move package, wrote hidden group and proof objects onchain, and built a React dashboard with graph visualization, group management, proof generation, and proof verification.

This is infrastructure, not a social app. The core primitive is a programmable invisible social graph that other apps can use for private access control, DAO permissions, reputation, events, and collaboration.

## 3-minute Demo Narration

GhostLink starts from a simple thesis: the future of Web3 identity is not just the wallet, it is the relationship graph. But relationship graphs should not be fully public.

On the dashboard, each edge represents a private relationship object. These edges are not public follower links. They represent trust, affiliation, collaboration, or membership. Sui is a strong fit because objects, ownership, and capabilities map naturally to the protocol.

Next, we create a hidden group. This could be a builder circle, investor syndicate, research group, or DAO core team. The group has an onchain object, but the member list is not treated as public social content.

When a user needs access, GhostLink generates a membership proof. The browser keeps a witness secret locally. The backend builds a Merkle path for the hidden group root and records public proof data. Verification checks the Merkle path, expiry, verifier signature, and nullifier uniqueness.

The key point: the verifier can confirm membership without seeing the wallet address, the full group list, or the private relationship graph.

Finally, we show the Sui testnet deployment: the GhostLink package is published, and hidden group and proof objects are written to testnet. This demonstrates that the protocol is not just a UI mock. It is a Sui-native relationship infrastructure layer.

## Taglines

- Private relationships. Publicly verifiable.
- Invisible social graphs for programmable trust.
- Prove the connection without exposing the graph.
- Sui-native infrastructure for hidden communities.
