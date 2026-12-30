# Dependency decisions and evidence

## Final audit findings

The live npm/Python audits found no advisories in the TorqueChain root, frontend, Express or Python environments at execution time. Hardhat 3.25.0 still declares Zod `^3.23.8`; forcing Zod 4 would violate its supported API. Its [Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) remains a release blocker and the security task deliberately fails. npm's suggested Hardhat downgrade is not applied blindly.

The compiler's old tmp dependency is overridden to 0.2.7. The first 0.2.6 repair was rejected by a rerun audit because a [follow-up advisory](https://github.com/advisories/GHSA-7c78-jf6q-g5cm) requires 0.2.7. Official npm metadata confirms the compatible Node >=14.14 engine. Contract compile and live tests are rerun with the override. Do not interpret a later unavailable audit source as a clean audit.

Registry capture is in `registry/dependencies.json`. Generation never resolves latest tags. Run `scripts/snapshot-dependencies.mjs` intentionally when updating the registry, then rerun installs and regression tests. Generated npm lockfiles are the resolved dependency record; pinned Python direct requirements do not lock all transitive dependencies.

## Official references consulted

- Firebase 13.5.1 resolves @firebase/app 0.16.8 and sibling packages requiring Node >=24.12.0, confirmed using official npm package metadata. Firebase selections therefore require that newer runtime; other stacks retain Node 22.18+. Tests also run with the Node 24.24.0 binary from the official node:24-slim image, extracted only into .work, without changing the user's global Node installation.

- Vite runtime requirements: https://vite.dev/guide/ — Node 20.19+ or 22.12+. V3 preserves V2's stricter 22.18+ / 24 baseline.
- Prisma 7 prerequisites: https://www.prisma.io/docs/orm/v7/reference/system-requirements and https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7 — ESM, PostgreSQL driver adapter and generated client.
- Hardhat: https://hardhat.org/docs/reference/nodejs-support and https://hardhat.org/docs/cookbook/custom-solidity-compiler — compatible Node and local compiler configuration.
- shadcn React/Tailwind integration: https://ui.shadcn.com/docs/tailwind-v4 — Tailwind 4 variables and React-compatible local components.
- Private Supabase storage: https://supabase.com/docs/guides/storage/buckets/fundamentals and https://supabase.com/docs/reference/javascript/file-buckets-download — private bucket checks and server-managed download.
- Current Python test client: https://starlette.dev/testclient/ and https://pypi.org/project/httpx2/ — HTTPX2 is a maintained HTTPX continuation, supported and preferred by the installed Starlette. The older FastAPI tutorial still mentions HTTPX. Actual installation, source inspection and tests take precedence over an assumption that the name is a typo.

## Version choices

- Solidity compiler is pinned to 0.8.30 to match the 0.8 contract pragma. The latest-tag compiler was 0.9.0 and is deliberately not substituted into a 0.8 workspace.
- TypeScript is pinned to 5.9.3, compatible with the selected React/Vue/Prisma toolchains. A newer major is not required for the starter.
- Prisma CLI, client and PostgreSQL adapter are pinned together to 7.10.1. V2 used major 7; the registry's newer major 8 was not substituted into a major-7 template.
- Expo React/React Native/Expo versions come together from the official blank-template metadata snapshot, preserving V2's compatibility strategy.
- HTTPX2 2.18.2 is retained after live validation. It is not a defective dependency in the supplied December 2026 context.

## Installation environment findings

This machine's automatic network-family selection caused intermittent npm connection timeouts. Test runs use process-local `NODE_OPTIONS='--dns-result-order=ipv4first --no-network-family-autoselection'`; no global configuration was changed. Some cached full registry metadata was stale and omitted newly published versions. Refreshing metadata with `--prefer-online` resolved those ETARGET failures; package versions were not silently replaced.
