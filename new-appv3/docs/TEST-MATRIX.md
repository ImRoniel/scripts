# Verification model and reproducible commands

## Three different scopes

1. `tests/generator.test.mjs` renders all 13 presets, the V2 stack cases and targeted integration cases, and checks shell safety, validation, failure recovery, publishing doubles and standalone behavior. These are generator tests, not installed application tests.
2. `tests/matrix.mjs --generate` enumerates 10,368 legacy/service topology assignments: framework, client language, styling, mobile, backend, database, Prisma, client SDK, additional API, AI and blockchain. Every valid selection is planned and rendered into an isolated directory, then removed. Invalid combinations retain the rejection reason. See the exact counts in TEST-RESULTS.md.
3. `tests/model-count.mjs` models the entire finite categorical technology domain. It checks frontend combinations for each framework/authentication state, then service topology, authentication/storage/cloud/layout/Docker/hashing constraints. Remaining dimensions are independent of those compatibility predicates and multiply the accepted count. A valid Git action sequence is counted separately. The generated registry and `tests/space.mjs` expose every axis. No runtime equivalence is assumed for disabled metadata; arrays alone use canonical set order. Adapter `auto` resolves to its sole supported adapter; PostgreSQL/Express additionally admits Prisma.

The counting argument depends on the current predicates in `core/config.mjs`. Adding a cross-factor predicate requires changing the factorization and its tests. Names, descriptions, role identifiers, API prefixes, upload limits and actual injective port values are validated parameters rather than finite categorical axes. The factored count is **not** an assertion that every generated project builds. The huge full space has not been individually planned, generated or run.

## Runtime execution

Use Node 24.12+ for the complete suite because Firebase configurations have a stricter engine requirement. Most individual non-Firebase stacks also support Node 22.18+. Test records state the actual Node version; no global runtime switch is performed by the generator.

```bash
npm test
node tests/matrix.mjs --generate
node tests/model-count.mjs
node tests/runtime.mjs --resume
node tests/runtime.mjs --legacy --resume
node tests/runtime.mjs --integrations --resume
node scripts/report-results.mjs
```

The runtime runner uses `.work/runtime/<configuration>` and separate result files. `--only <identifier>` selects a case, `--limit <count>` bounds a run, `--refresh` updates only generator-owned fixture source, and `--reuse-python` explicitly shares the installed TorqueChain venv. Do not use fixture refresh on user projects. The runner executes real installation followed by lint/build/component tests, not remote publication. Live database tests require a dedicated `_test` database; unit fixture status is not counted as connectivity evidence.

```bash
node tests/exhaustive.mjs --mode plan --limit 1000 --resume
node tests/exhaustive.mjs --mode generate --limit 1000 --resume
node tests/exhaustive.mjs --mode runtime --limit 1000 --resume
```

The last commands walk the complete mixed-radix Cartesian domain, validate each assignment and retain a checkpoint. External publishing is never called. Full runtime execution is not realistically finishable at this domain size. `results/unexecuted.json`, the exact axes, accepted groups and completed case records together identify the remaining domain without pretending a short pairwise run is exhaustive.

## High-risk live checks

- `tests/acceptance.mjs`: independent Express, MongoDB, AI and Hardhat; sessions, upload, hashing, registration, verification, failure states and shutdown.
- `tests/permissions.mjs`: persistent identity, privilege boundaries, grants, expiration and revocation against real MongoDB.
- `tests/storage-adapter.mjs`: actual Supabase SDK against an explicitly isolated HTTP provider double.
- `tests/shutdown.mjs`: all root development process groups start and stop.
- `tests/verification.mjs`: Chromium, Python training/evaluation, contract tests, live database adapters, shell and reproducible distribution checks.
- `tests/browser-auth.mjs`: real React/Vue browser registration, login/logout and CSRF enforcement with a disposable MongoDB database.
- `tests/prisma.mjs`: actual PostgreSQL migration, generated client and repeatable model seed.
- `tests/docker.mjs`: generated-image build, health and inter-container communication.
- `tests/distribution.mjs`: reproducible source archive, exclusions, checksums and extracted CLI generation.

Runtime case coverage is presets, legacy stack paths and targeted higher-order integrations. It is **not certified pairwise coverage of every V3 dimension**. Missing execution and environmental restrictions remain visible rather than being converted to passing tests.

## Systematic legacy-topology pair coverage

`node tests/pairwise.mjs` derives the exact feasible pair universe from all 3,582 valid legacy/service topologies. Completed runtime cases earn coverage only for their selected axis values. A deterministic greedy cover selects supplemental configurations for uncovered pairs. Run them with `node tests/runtime.mjs --matrix docs/results/pairwise-cases.json --resume --reuse-python`, then recompute pair coverage. `results/pairwise-summary.json` separates planned pair coverage from actual completed runtime coverage. This is exact pair coverage of the documented eleven axes, not all V3 dimensions or all higher-order interactions.
