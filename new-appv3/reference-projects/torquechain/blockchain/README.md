# Blockchain workspace

Run `npm run compile`, `npm run dev` in one terminal, then `npm run deploy` in another. `npm test` uses an isolated ephemeral local node. Run `npm run sync-abi` after deployment. No cryptocurrency or production keys are required. Public deployment requires explicit ALLOW_PUBLIC_DEPLOY=true, RPC configuration and a funded test-only signer.

Only random keys and SHA-256 fingerprints belong on-chain. Keep identity and documents off-chain. Matching fingerprints prove unchanged bytes against a reference, not truth of original contents. Local Hardhat accounts are public development accounts; never fund or reuse them outside local testing.
