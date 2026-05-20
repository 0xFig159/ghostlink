# GhostLink - Sui Overflow 2026 Submission

## Project Name

GhostLink

## Track

Infra & DevX

GhostLink is protocol infrastructure for private onchain relationship graphs. It uses Sui objects, capability-style access, hidden groups, versioned Merkle roots, and membership proofs to make private social permissions programmable.

## One-line Pitch

GhostLink is a private relationship protocol where users create invisible onchain social connections and prove hidden group membership without exposing their social graph.

## Short Description

Public social graphs are a poor fit for trust, affiliation, and private coordination. GhostLink turns relationships into Sui-native objects and lets users form hidden groups, generate membership proofs, and unlock access without revealing full membership lists or private relationship edges.

The MVP demonstrates:

- Relationship objects and relationship capabilities
- Hidden groups with private membership state
- Client-side witness secrets
- Versioned Merkle membership roots
- Nullifier-based replay protection
- Sui testnet objects for groups and proofs
- React graph visualization and proof UX
- Bun/Hono API with SQLite and Sui relayer

## Why Sui

GhostLink is built around Sui's strengths:

- Object-centric data model maps naturally to relationship, capability, hidden group, member, and proof objects.
- Ownership and transfer semantics make relationship capabilities concrete.
- Fast object mutation works well for group roots and proof records.
- Move objects provide a clean primitive for programmable relationship permissions.

This would feel much weaker as a generic EVM social app. On Sui, the protocol can model relationships as first-class programmable objects.

## What Is New

GhostLink is not a chat app, public social app, friend NFT, or badge system. It is an invisible social graph layer:

- Users can create relationships without exposing a public follower graph.
- Groups can remain hidden while still issuing verifiable access proofs.
- Proofs reveal public signals, not the member address or full member list.
- Nullifiers prevent proof replay.
- Sui objects record relationship, group, and proof state on testnet.

## Demo Flow

1. Open the GhostLink dashboard.
2. Create or inspect trusted relationships.
3. Create a hidden group.
4. Invite a member into the group.
5. Generate a ZK-style membership proof using a client-side witness secret.
6. Verify the proof and unlock restricted access.
7. Show testnet package and proof object IDs.

## Testnet Deployment

- Package ID: `0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325`
- Publish digest: `StRSdNkBZ8ziaXfVSU1MPN5kKcZ69vXhzN8CmHAJY1E`
- Smoke-call digest: `gWvdiVLZZ6rrELUZdb3VxvVrhszzzDNRBgsCY6uMxUS`
- Testnet hidden group object: `0x8e7f75f6cc1bbfb61c54327041b95712181c0af52d0e8d17cd577f531f211114`
- Testnet proof object: `0x9204188818f9d5cb1ad370c50566e2b9e940080a5c1f213d504bd2200afe3c51`

## Tech Stack

- Frontend: Vite, React, TypeScript, React Router, TailwindCSS, React Flow, TanStack Query, Zustand, Sui dApp Kit
- Backend: Bun, Hono, Drizzle ORM, SQLite, Zod, SSE
- Blockchain: Sui Move, Sui TypeScript SDK, local Sui CLI relayer fallback
- Proof layer: `ghostlink-merkle-v1` with client witness secrets, Merkle paths, public signals, and nullifier replay protection

## Links

- Repository: add GitHub repository URL
- Demo video: add video URL
- Live app: add deployment URL
- Sui Overflow 2026: https://overflow.sui.io/

## Notes For Judges

The MVP proof layer is SNARK-ready. The current implementation uses a TypeScript Merkle verifier and a Circom reference circuit is included at `circuits/membership.circom`. The public signal shape is designed so a Groth16/Plonk verifier can replace the current verifier without changing the product flow.
