# Implementation ledger

## Phase 0 — inspection

- Workspace `/home/roniel_cuaresma/scripts` is not a Git repository. `git status --short` returned 128 before any edits. The existing empty `new-appv3/` directory is the implementation destination. Unrelated scripts remain untouched.
- Read all 890 lines of `reference/newapp.sh`. Preserved byte-identical source and the supplied master under `baseline/`; originals remain untouched.
- V2 SHA-256: `101858c777150b0b44695f14b6b4546263d675785af9f4b76e859d711981e2d3`.
- Master SHA-256: `0659fa6b2bb44514a05457776fc1c3739be68bc0c2816d44e146f77ecb79a6c5`.
- No applicable AGENTS.md or existing project documentation/configuration was found.
- Environment: Node 22.23.3, npm 12.2.0, Python 3.14.4 with venv/ensurepip, Docker Engine 29.1.3 and Compose 2.40.3 available; system pip and ShellCheck absent initially.
- Dependency investigation: the FastAPI tutorial initially suggested `httpx`. Actual installation of the current Starlette emitted a deprecation warning and its source imports `httpx2` first. Current https://starlette.dev/testclient/ and https://pypi.org/project/httpx2/ confirm `httpx2` is valid and preferred. The initial suspicion was incorrect; V3 retains V2's intended dependency, pinned to 2.18.2, and reruns tests with it.
- Master document is available; extract original issue table cells and verify dependencies and totals rather than inventing a backlog.

## Architectural decisions

- Bash remains the executable/sourced boundary. JSON configuration, schema validation and file rendering use dependency-free Node modules, already required by V2. This avoids shell evaluation and duplicated escaping-heavy heredocs. Shell modules own the launcher and installation boundary; component generators are separate Node modules and reusable templates.
- Preserve V2's intentional sourced `newapp` change into the generated directory only after successful generation. Help, failures, diagnostics, preview and executable invocation leave the parent shell unchanged.
- Pin direct dependency versions from package metadata and retain generated lockfiles after installation. Never resolve `latest` during generation.
- Local private data and generated session secrets stay in ignored paths. Remote repository creation and pushing remain distinct explicit actions.

## Phases 1–2 — core and migration

- Added namespaced Bash entry point and modules for CLI, prompts, normalization, dependency registry, compatibility checks, preview, diagnostics, installation, publication and reporting. No imported configuration is evaluated as shell code.
- Migrated React/Vue JS/TS, Vite/Tailwind, Expo, Express, FastAPI, Mongoose/pg/Prisma/PyMongo/Psycopg, client SDKs, root commands, environment setup, Docker, Actions and editor choices. Preserved successful sourced-command directory behavior and independent direct execution.
- Built isolated V2 regression cases plus cancellation, existing destination, injection, spaces, source, missing tools, failed/interrupted installation and environment rerun tests. Public/private publishing tests use command doubles only.
- Resolved generated regular-expression escaping and Oxlint traversal of dependency directories. Reran affected frontend, Express and PostgreSQL cases.

## Phases 3–4 — infrastructure and multiple services

- Added strict Express TypeScript, validation/errors/logging, health/readiness, persistent sessions with CSRF and fixation prevention, role checks and resource grants, authorized private storage, file hashing/version predecessors and authenticated PDF infrastructure.
- Added React routing, shadcn-compatible button/configuration, form/query/state/chart integrations, and Vue equivalents where supported. Added a functional Vue session starter after detecting a missing selected-template path. Layered and clean health use cases are wired into controllers rather than disconnected examples.
- Fixed unknown API paths incorrectly intercepted by storage authentication. Restricted chain registration to upload authority rather than merely read authority. Added a regression assertion for read-only resource grants.
- Added independent additional FastAPI and AI services, per-service env and ports, process-group coordination, Compose service DNS and conditional root/CI commands.
- Playwright initially lacked its separate headless-shell download. Used its installed Chromium channel; replaced a detached root coordinator in Playwright's webServer with the direct frontend command so browser cleanup does not orphan Vite. Chromium chart/responsive checks then passed.

## Phases 5–6 — research, blockchain and presets

- Implemented synthetic grouped data generation, separate ground truth, Isolation Forest, MAD, session-level Linear Regression, extra classification/clustering demonstrations, training/evaluation and validated internal API contracts. No private dataset download or production model claim.
- Implemented immutable document-fingerprint registry, authorized registrars, events, local compile/deploy/tests, ABI synchronization, backend receipts/retries and explicit UNAVAILABLE versus MISMATCH states. Uses established SHA-256, not custom cryptography.
- Added all 13 required presets, TorqueChain deployment/collaboration/research documentation and original master-derived project-management artifacts. Extraction verifies IDs, totals, dependency references, cycles and corrected ordering.

## Phases 7–8 — verification and repair

- Live host TorqueChain flow passed: TypeScript builds, real MongoDB, independent AI, local chain/deployment, persistent sessions, denied resources, synthetic upload/hash, unchanged/changed verification, AI contract and external-service failures.
- Actual Supabase SDK tested against an isolated private-provider HTTP fixture. Live MongoDB/pg/PyMongo/Psycopg test databases are separate from unit fixtures. Physical mobile devices and live cloud providers are not claimed.
- Enumerated 10,368 legacy/service topology assignments; all 3,582 valid selections rendered without generation failures. The full categorical model is factorized, not falsely described as individually runtime-tested. Full enumeration has a resumable runner.
- Fixed a result-writer race between separate runtime runners by using independent per-case records and deterministic aggregation. Historical failures remain in logs; reruns replace only their corresponding latest result.
- Network issues include automatic address-family selection, stale npm metadata omitting existing Expo/Prisma versions, and slow tarball/container downloads. Refresh exact official metadata rather than changing versions blindly. Tests use process-local network settings only.
- Prisma is explicitly pinned to 7.10.1 across CLI/client/adapter, preserving the V2 major-7 integration. Compiler 0.8.30 matches the contract pragma; TypeScript 5.9.3 is deliberate. No global configuration was altered.
- Added resumable runtime suites, actual Chromium and local database/chain/AI checks, generated Docker build/communication tests and a reproducible embedded-resource standalone build. See machine results for the latest executed, failed or blocked operations; this ledger is not a blanket passing claim.

## Release decision

Final recorded coverage: 94 generator tests; 73 runtime cases with both setup and component checks passing, including all 13 presets, all 41 legacy stack selections and 8 supplemental pairwise cases. All 299 feasible pairs of the eleven legacy/service axes are covered. All 3,582 accepted topologies out of 10,368 assignments generated successfully. Full finite technology compatibility is counted by factorization, not runtime enumeration.

The aggregate contains 290 execution records: 289 PASS, one FAIL (the disclosed upstream blockchain-tooling audit), zero BLOCKED and zero unexecuted requested runtime-case operations. These are execution records, not every nested assertion; unconfigured database checks inside component suites may skip, while separate live driver tests verify connectivity. Live TorqueChain acceptance, browser flows, Docker, Prisma, AI, chain and process shutdown pass. Reproducible standalone/source distributions and a clean reference project are delivered. No global newapp installation, shell profile or remote repository was modified.

### Final continuation verification

- Firebase's transitive packages declare Node >=24.12.0 even though its umbrella package has no engine field. Added selection-specific generator/project diagnostics and a setup guard after observing EBADENGINE warnings. Firebase runtime checks use an isolated Node 24.24.0 binary; the general Node 22 baseline remains available for compatible selections.

- Actual generated Docker images built and MongoDB, Express, FastAPI and Hardhat became healthy; API-to-AI and chain communication used service DNS. The isolated Compose test was shut down and only its own volumes removed.
- Live Prisma 7 migration, client generation, validation and two idempotent model seed runs passed against a disposable PostgreSQL database, which was dropped afterward.
- A real Chromium login exposed an extra `fullName` field rejected by the backend's strict login schema. React and Vue now send that field only during registration. Registration, logout, login, persistent identity and CSRF rejection passed with real MongoDB for both frontends.
- Expo's initial network/cache failures were diagnosed rather than hidden. Official-template Expo JavaScript, TypeScript and Expo Router Android exports subsequently passed; per-case completion remains recorded in the runtime records. Physical-device verification remains unperformed.
- ShellCheck 0.11.0 was extracted under .work from a package download, not globally installed. Modular and standalone Bash syntax, ShellCheck and byte-identical standalone builds passed.
- Live security audits passed for root/client/server/Python but flagged blockchain tooling. Upgraded the compiler's transitive tmp through an explicit tested 0.2.7 override after the first 0.2.6 repair still failed an additional advisory. Hardhat's required Zod 3 remains flagged; forcing incompatible Zod 4 or downgrading Hardhat is not an acceptable blind fix. The audit remains FAIL, is documented in generated blockchain projects and blocks release-candidate classification.
- Added explicit V2/V3 requirement-to-evidence traceability, actual installed version snapshots, feasible-pair runtime accounting and source packaging that excludes dependency trees, environment files and the original private master document. These accounting records do not inflate executed test counts.

Classify as ALPHA until outstanding runtime/platform verification and production hardening are resolved. The implementation is substantially functional but does not satisfy every requested professional/production acceptance criterion. Do not label it release candidate merely because source generation passes. Final numbers are generated in TEST-RESULTS.md and results.json.
