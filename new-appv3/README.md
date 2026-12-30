# NEWAPP V3

**3.0.0-alpha.1 — ALPHA.** Review [test evidence](docs/TEST-RESULTS.md) and [known limitations](docs/KNOWN-LIMITATIONS.md); this is not a production release candidate.

The blockchain tooling audit has an unresolved upstream Hardhat/Zod advisory. The security command intentionally fails rather than suppressing it. Firebase selections require Node 24.12+; compatible non-Firebase projects retain Node 22.18+ support.

A modular project generator for React, Vue, Expo, Express, FastAPI, databases, private files, synthetic ML workspaces and local Ethereum-compatible document registries.

```bash
source ./newapp.sh
newapp
newapp --list-presets
newapp --preset torquechain --name torquechain-demo --non-interactive --no-install
```

The implementation lives alongside a preserved V2 baseline. It does not modify an existing installation, shell profile or user project. Generation supports review, config import/export, dry-run, explicit output directories and repeatable setup. Bash is the public command boundary; dependency-free Node modules handle JSON and source rendering.

See [installation](docs/INSTALLATION.md), [migration](docs/MIGRATION.md), [architecture](docs/V3-ARCHITECTURE.md), [extension guide](docs/EXTENDING.md), [dependency decisions](docs/DEPENDENCIES.md) and [troubleshooting](docs/TROUBLESHOOTING.md).

```bash
npm test
npm run test:matrix
node tests/model-count.mjs
npm run test:runtime
node tests/runtime.mjs --legacy --resume
node tests/runtime.mjs --integrations --resume
npm run build
```

Runtime tests download real dependencies and create isolated projects under .work. Publishing tests use local command doubles. Full matrix continuation is available through `node tests/exhaustive.mjs --mode plan --resume` and `--mode runtime`; the full technology space is enormous. Actual coverage and release classification are recorded in docs/TEST-RESULTS.md, docs/KNOWN-LIMITATIONS.md and docs/TORQUECHAIN-ACCEPTANCE.md. A preset existing does not by itself prove every runtime integration passed.

The clean [TorqueChain reference](reference-projects/torquechain/README.md) contains source and reviewed matching npm lockfiles, not dependencies or local secrets. `npm run build` produces the standalone executable. `node scripts/package-source.mjs` packages the modular source, reports and reference separately; neither operation installs a global command or modifies a shell profile.
