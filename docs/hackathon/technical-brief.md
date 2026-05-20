# GhostLink Technical Brief

## Architecture

```mermaid
flowchart TD
  Web["Vite + React App"] --> API["Bun + Hono API"]
  API --> SQLite["SQLite + Drizzle"]
  API --> Proof["ghostlink-merkle-v1 Proof Layer"]
  API --> Relayer["Sui Relayer"]
  Relayer --> Sui["Sui Testnet Move Package"]
  API --> SSE["SSE Event Stream"]
```

## Core Objects

Move module: `ghostlink::protocol`

- `Relationship`: private trust edge
- `RelationshipCap`: capability object for proof/access flows
- `HiddenGroup`: hidden community object
- `GroupMember`: private membership handle
- `MembershipProof`: onchain proof record with proof hash, root hash, and nullifier hash

## Proof Model

Scheme: `ghostlink-merkle-v1`

Private witness:

- `memberAddress`
- `witnessSecret`
- `pathElements`
- `pathIndices`

Public signals:

- `groupIdHash`
- `membershipRoot`
- `rootVersion`
- `nullifierHash`
- `proofType`
- `expiresAt`

Verification checks:

- Proof hash matches public signals and Merkle path
- Merkle path resolves to the stored root
- Verifier signature is valid
- Proof is not expired
- Nullifier has not been consumed

## Client Witness

The browser generates and stores a local witness secret per `groupId + address`. The server stores only the witness secret hash and the resulting commitment. This avoids server-derived membership witnesses while keeping the MVP usable.

## Sui Relayer

Relayer modes:

- SDK mode: set `SUI_RELAYER_PRIVATE_KEY`
- Local CLI mode: omit `SUI_RELAYER_PRIVATE_KEY`, set `SUI_CLI_PATH=sui`
- Demo mode: `DEMO_MODE=true`, no chain writes

Testnet package:

```text
0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325
```

## Why This Is Sui-Native

Sui's object model lets GhostLink represent social trust as composable state:

- relationships are objects
- capabilities are objects
- hidden groups are objects
- proof records are objects
- ownership and transfer semantics define who can hold permission

The protocol is designed around Sui object ownership rather than account-centric public follower lists.

## Future SNARK Upgrade

`circuits/membership.circom` defines the replacement circuit boundary. A production SNARK version would:

1. Compile the circuit with Circom and circomlib.
2. Generate proving and verification keys.
3. Generate proofs client-side or in a prover service.
4. Replace the TypeScript Merkle verifier with Groth16/Plonk verification.
5. Optionally record verification key hashes on Sui.
