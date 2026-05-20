# GhostLink Demo Script

Target length: 3-4 minutes.

## Setup

Start locally:

```bash
bun run seed
bun run dev:server
bun run dev:web
```

For testnet relayer mode with local Sui CLI:

```bash
export DEMO_MODE=false
export SUI_NETWORK=testnet
export SUI_PACKAGE_ID=0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325
export SUI_CLI_PATH=sui
export PROOF_SIGNING_SECRET=replace-with-production-secret
bun run dev:server
```

## Scene 1 - Problem

Show home page.

Narration:

"Most Web3 social systems make the graph public. But real trust is contextual. Some relationships should be usable without being exposed."

Point at:

- Relationship graph
- Hidden edges
- Metrics for relationships, groups, and proofs

## Scene 2 - Relationship Objects

Open Relationships page.

Narration:

"GhostLink treats relationships as first-class Sui-native primitives. These are not public follows or NFTs. They are private trust edges that can create capabilities."

Show:

- Existing relationship cards
- Capability list
- Graph privacy mode

## Scene 3 - Hidden Group

Open Groups page.

Narration:

"Hidden groups represent invisible communities: builder circles, DAO core teams, research groups, or alpha syndicates. The app can show the user's local view without turning the group into a public social graph."

Action:

- Create a group or use seeded `Builder Circle`
- Invite a member

## Scene 4 - Membership Proof

Open Proofs page.

Narration:

"To unlock access, a user generates a membership proof. The witness secret is stored client-side. The proof exposes only public signals: group hash, root, nullifier, and expiry."

Action:

- Select group
- Generate proof
- Show proof hash, root version, nullifier

## Scene 5 - Verify and Unlock

Click Verify.

Narration:

"Verification checks the Merkle path and consumes the nullifier, so the same proof cannot be replayed. The verifier learns membership, but not the wallet address or full member list."

Action:

- Verify once: valid
- Optional: verify again to show replay rejection

## Scene 6 - Sui Testnet Evidence

Show terminal or docs.

Narration:

"The Move package is deployed on Sui testnet. The relayer can use either the Sui TypeScript SDK or the local Sui CLI, and we have written real group and proof objects onchain."

Show:

- Package ID: `0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325`
- Group object: `0x8e7f75f6cc1bbfb61c54327041b95712181c0af52d0e8d17cd577f531f211114`
- Proof object: `0x9204188818f9d5cb1ad370c50566e2b9e940080a5c1f213d504bd2200afe3c51`

## Closing

"GhostLink is not another social app. It is programmable private relationship infrastructure for Sui."
