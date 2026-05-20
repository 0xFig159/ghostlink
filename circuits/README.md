# GhostLink Membership Circuit

`membership.circom` is the SNARK replacement target for the current `ghostlink-merkle-v1` proof payload.

Public signals:

- `groupIdHash`
- `membershipRoot`
- `nullifierHash`

Private witness:

- `memberAddress`
- `witnessSecret`
- `pathElements`
- `pathIndices`

The app currently generates the same public signal shape with a TypeScript Merkle verifier. To switch to Groth16/Plonk, compile this circuit with Circom and circomlib, generate proving/verifying keys, then replace `verifyZkMembershipPayload` with a verifier call while keeping `/api/proofs/*` unchanged.
