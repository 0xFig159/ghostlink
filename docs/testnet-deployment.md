# Testnet Deployment

1. Build the Move package:

```bash
cd contracts/ghostlink
sui move build
```

2. Publish to Sui testnet:

```bash
sui client switch --env testnet
sui client publish --gas-budget 100000000
```

3. Export the package id and relayer key before starting the API:

```bash
export DEMO_MODE=false
export SUI_NETWORK=testnet
export SUI_PACKAGE_ID=0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325
export PROOF_SIGNING_SECRET=replace-with-production-secret
bun run dev:server
```

Published package:

- Package ID: `0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325`
- Publish digest: `StRSdNkBZ8ziaXfVSU1MPN5kKcZ69vXhzN8CmHAJY1E`
- Smoke-call digest: `gWvdiVLZZ6rrELUZdb3VxvVrhszzzDNRBgsCY6uMxUS`

When `DEMO_MODE=false`, the server fails fast if `SUI_PACKAGE_ID` is missing. If `SUI_RELAYER_PRIVATE_KEY` is set, the API relays with the Sui TypeScript SDK. If it is omitted, the API falls back to the local `sui client call` command via `SUI_CLI_PATH` so local testnet wallets can relay without exporting private keys.
