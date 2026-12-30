# Test results

Generated from machine records by `node scripts/report-results.mjs`. Release classification: **ALPHA**. Counts are execution records, not individual assertions; matrix assignments are reported separately. Historical failed attempts remain in logs and the ledger; the latest completed result wins for a rerun.

## Summary

- Execution records: 290; PASS 289; FAIL 1; BLOCKED 0; NOT RUN 0; SKIPPED WITH REASON 0.
- Legacy/service topology: 10368 configurations, 3582 valid/planned, 6786 rejected, 3582 generated, 0 generation failures.
- Runtime-case installations passed: 73. Checks executed successfully: 73. These include unit tests, builds and explicitly skipped unconfigured database tests; they are **not** all live end-to-end integrations.
- Runtime cases containing a Node build/mobile export: 67 passed.
- Finite categorical model: 112123359345298636800 accepted selections, counted by factorization across 1117440 checked factor assignments. This is **not individual enumeration or runtime execution** of that many projects.
- Full-system live integration: TorqueChain. See the acceptance report for actual steps.
- 0 setup/check case operations lack a passing latest result; exact configurations and reasons are in results/unexecuted.json.

## Pairwise runtime coverage

299 of 299 feasible pairs covered across eleven legacy/service axes; 0 supplemental cases remain. This is not pairwise coverage of every V3 feature dimension. See results/pairwise-summary.json.

## Environment

```json
{
  "generator": "3.0.0-alpha.1",
  "node": "v22.23.3",
  "npm": "12.2.0",
  "python": "Python 3.14.4",
  "docker": "29.1.3",
  "dependencies": "registry/dependencies.json"
}
```

## Runtime cases

| Test | Status | Configuration | Description |
|---|---|---|---|
| RUNTIME-CLEAN-TS-check | PASS | CLEAN-TS | Clean TypeScript backend |
| RUNTIME-CLEAN-TS-setup | PASS | CLEAN-TS | Clean TypeScript backend |
| RUNTIME-EXPO-ROUTER-check | PASS | EXPO-ROUTER | Expo Router TypeScript |
| RUNTIME-EXPO-ROUTER-setup | PASS | EXPO-ROUTER | Expo Router TypeScript |
| RUNTIME-JS-AUTH-check | PASS | JS-AUTH | JavaScript sessions and storage |
| RUNTIME-JS-AUTH-setup | PASS | JS-AUTH | JavaScript sessions and storage |
| RUNTIME-LAYERED-JS-check | PASS | LAYERED-JS | Layered JavaScript backend |
| RUNTIME-LAYERED-JS-setup | PASS | LAYERED-JS | Layered JavaScript backend |
| RUNTIME-MULTI-API-check | PASS | MULTI-API | Express and independent FastAPI |
| RUNTIME-MULTI-API-setup | PASS | MULTI-API | Express and independent FastAPI |
| RUNTIME-PAIR-15e27710d1be2a08-check | PASS | PAIR-15e27710d1be2a08 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-15e27710d1be2a08-setup | PASS | PAIR-15e27710d1be2a08 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-18fa1055e815baf3-check | PASS | PAIR-18fa1055e815baf3 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-18fa1055e815baf3-setup | PASS | PAIR-18fa1055e815baf3 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-986812cb21caa076-check | PASS | PAIR-986812cb21caa076 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-986812cb21caa076-setup | PASS | PAIR-986812cb21caa076 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-9ba0a099d4183e08-check | PASS | PAIR-9ba0a099d4183e08 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-9ba0a099d4183e08-setup | PASS | PAIR-9ba0a099d4183e08 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-a150e6ceb7933e64-check | PASS | PAIR-a150e6ceb7933e64 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-a150e6ceb7933e64-setup | PASS | PAIR-a150e6ceb7933e64 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-b27a555718163af7-check | PASS | PAIR-b27a555718163af7 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-b27a555718163af7-setup | PASS | PAIR-b27a555718163af7 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-b38ea21ad3427e81-check | PASS | PAIR-b38ea21ad3427e81 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-b38ea21ad3427e81-setup | PASS | PAIR-b38ea21ad3427e81 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-e02303cc00e24a76-check | PASS | PAIR-e02303cc00e24a76 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PAIR-e02303cc00e24a76-setup | PASS | PAIR-e02303cc00e24a76 | Systematic legacy-topology pairwise runtime case |
| RUNTIME-PRESET-ai-application-check | PASS | PRESET-ai-application | Preset ai-application |
| RUNTIME-PRESET-ai-application-setup | PASS | PRESET-ai-application | Preset ai-application |
| RUNTIME-PRESET-blockchain-application-check | PASS | PRESET-blockchain-application | Preset blockchain-application |
| RUNTIME-PRESET-blockchain-application-setup | PASS | PRESET-blockchain-application | Preset blockchain-application |
| RUNTIME-PRESET-cross-platform-check | PASS | PRESET-cross-platform | Preset cross-platform |
| RUNTIME-PRESET-cross-platform-setup | PASS | PRESET-cross-platform | Preset cross-platform |
| RUNTIME-PRESET-enterprise-check | PASS | PRESET-enterprise | Preset enterprise |
| RUNTIME-PRESET-enterprise-setup | PASS | PRESET-enterprise | Preset enterprise |
| RUNTIME-PRESET-mern-check | PASS | PRESET-mern | Preset mern |
| RUNTIME-PRESET-mern-setup | PASS | PRESET-mern | Preset mern |
| RUNTIME-PRESET-minimal-web-check | PASS | PRESET-minimal-web | Preset minimal-web |
| RUNTIME-PRESET-minimal-web-setup | PASS | PRESET-minimal-web | Preset minimal-web |
| RUNTIME-PRESET-mobile-application-check | PASS | PRESET-mobile-application | Preset mobile-application |
| RUNTIME-PRESET-mobile-application-setup | PASS | PRESET-mobile-application | Preset mobile-application |
| RUNTIME-PRESET-modern-react-check | PASS | PRESET-modern-react | Preset modern-react |
| RUNTIME-PRESET-modern-react-setup | PASS | PRESET-modern-react | Preset modern-react |
| RUNTIME-PRESET-pern-check | PASS | PRESET-pern | Preset pern |
| RUNTIME-PRESET-pern-setup | PASS | PRESET-pern | Preset pern |
| RUNTIME-PRESET-python-api-check | PASS | PRESET-python-api | Preset python-api |
| RUNTIME-PRESET-python-api-setup | PASS | PRESET-python-api | Preset python-api |
| RUNTIME-PRESET-research-application-check | PASS | PRESET-research-application | Preset research-application |
| RUNTIME-PRESET-research-application-setup | PASS | PRESET-research-application | Preset research-application |
| RUNTIME-PRESET-torquechain-check | PASS | PRESET-torquechain | Preset torquechain |
| RUNTIME-PRESET-torquechain-setup | PASS | PRESET-torquechain | Preset torquechain |
| RUNTIME-PRESET-vue-application-check | PASS | PRESET-vue-application | Preset vue-application |
| RUNTIME-PRESET-vue-application-setup | PASS | PRESET-vue-application | Preset vue-application |
| RUNTIME-PRISMA-TS-check | PASS | PRISMA-TS | Prisma TypeScript |
| RUNTIME-PRISMA-TS-setup | PASS | PRISMA-TS | Prisma TypeScript |
| RUNTIME-REACT-REDUX-check | PASS | REACT-REDUX | React Redux chart and Axios |
| RUNTIME-REACT-REDUX-setup | PASS | REACT-REDUX | React Redux chart and Axios |
| RUNTIME-REACT-ZUSTAND-check | PASS | REACT-ZUSTAND | React Zustand CSS modules |
| RUNTIME-REACT-ZUSTAND-setup | PASS | REACT-ZUSTAND | React Zustand CSS modules |
| RUNTIME-V2-001-check | PASS | V2-001 | React only |
| RUNTIME-V2-001-setup | PASS | V2-001 | React only |
| RUNTIME-V2-002-check | PASS | V2-002 | Vue only |
| RUNTIME-V2-002-setup | PASS | V2-002 | Vue only |
| RUNTIME-V2-003-check | PASS | V2-003 | React JavaScript |
| RUNTIME-V2-003-setup | PASS | V2-003 | React JavaScript |
| RUNTIME-V2-004-check | PASS | V2-004 | React TypeScript |
| RUNTIME-V2-004-setup | PASS | V2-004 | React TypeScript |
| RUNTIME-V2-005-check | PASS | V2-005 | Vue JavaScript |
| RUNTIME-V2-005-setup | PASS | V2-005 | Vue JavaScript |
| RUNTIME-V2-006-check | PASS | V2-006 | Vue TypeScript |
| RUNTIME-V2-006-setup | PASS | V2-006 | Vue TypeScript |
| RUNTIME-V2-007-check | PASS | V2-007 | React Tailwind |
| RUNTIME-V2-007-setup | PASS | V2-007 | React Tailwind |
| RUNTIME-V2-008-check | PASS | V2-008 | Vue Tailwind |
| RUNTIME-V2-008-setup | PASS | V2-008 | Vue Tailwind |
| RUNTIME-V2-009-check | PASS | V2-009 | Expo only |
| RUNTIME-V2-009-setup | PASS | V2-009 | Expo only |
| RUNTIME-V2-010-check | PASS | V2-010 | React and Expo |
| RUNTIME-V2-010-setup | PASS | V2-010 | React and Expo |
| RUNTIME-V2-011-check | PASS | V2-011 | Vue and Expo |
| RUNTIME-V2-011-setup | PASS | V2-011 | Vue and Expo |
| RUNTIME-V2-012-check | PASS | V2-012 | Express only |
| RUNTIME-V2-012-setup | PASS | V2-012 | Express only |
| RUNTIME-V2-013-check | PASS | V2-013 | FastAPI only |
| RUNTIME-V2-013-setup | PASS | V2-013 | FastAPI only |
| RUNTIME-V2-014-check | PASS | V2-014 | Express MongoDB |
| RUNTIME-V2-014-setup | PASS | V2-014 | Express MongoDB |
| RUNTIME-V2-015-check | PASS | V2-015 | Express PostgreSQL pg |
| RUNTIME-V2-015-setup | PASS | V2-015 | Express PostgreSQL pg |
| RUNTIME-V2-016-check | PASS | V2-016 | Express PostgreSQL Prisma |
| RUNTIME-V2-016-setup | PASS | V2-016 | Express PostgreSQL Prisma |
| RUNTIME-V2-017-check | PASS | V2-017 | FastAPI MongoDB |
| RUNTIME-V2-017-setup | PASS | V2-017 | FastAPI MongoDB |
| RUNTIME-V2-018-check | PASS | V2-018 | FastAPI PostgreSQL |
| RUNTIME-V2-018-setup | PASS | V2-018 | FastAPI PostgreSQL |
| RUNTIME-V2-019-check | PASS | V2-019 | React Express MongoDB |
| RUNTIME-V2-019-setup | PASS | V2-019 | React Express MongoDB |
| RUNTIME-V2-020-check | PASS | V2-020 | React Express PostgreSQL |
| RUNTIME-V2-020-setup | PASS | V2-020 | React Express PostgreSQL |
| RUNTIME-V2-021-check | PASS | V2-021 | React FastAPI MongoDB |
| RUNTIME-V2-021-setup | PASS | V2-021 | React FastAPI MongoDB |
| RUNTIME-V2-022-check | PASS | V2-022 | React FastAPI PostgreSQL |
| RUNTIME-V2-022-setup | PASS | V2-022 | React FastAPI PostgreSQL |
| RUNTIME-V2-023-check | PASS | V2-023 | Vue Express MongoDB |
| RUNTIME-V2-023-setup | PASS | V2-023 | Vue Express MongoDB |
| RUNTIME-V2-024-check | PASS | V2-024 | Vue FastAPI PostgreSQL |
| RUNTIME-V2-024-setup | PASS | V2-024 | Vue FastAPI PostgreSQL |
| RUNTIME-V2-025-check | PASS | V2-025 | Mobile Express |
| RUNTIME-V2-025-setup | PASS | V2-025 | Mobile Express |
| RUNTIME-V2-026-check | PASS | V2-026 | Mobile FastAPI |
| RUNTIME-V2-026-setup | PASS | V2-026 | Mobile FastAPI |
| RUNTIME-V2-027-check | PASS | V2-027 | Web mobile Express |
| RUNTIME-V2-027-setup | PASS | V2-027 | Web mobile Express |
| RUNTIME-V2-028-check | PASS | V2-028 | Web mobile FastAPI |
| RUNTIME-V2-028-setup | PASS | V2-028 | Web mobile FastAPI |
| RUNTIME-V2-029-check | PASS | V2-029 | Supabase web |
| RUNTIME-V2-029-setup | PASS | V2-029 | Supabase web |
| RUNTIME-V2-030-check | PASS | V2-030 | Firebase web |
| RUNTIME-V2-030-setup | PASS | V2-030 | Firebase web |
| RUNTIME-V2-031-check | PASS | V2-031 | Supabase mobile |
| RUNTIME-V2-031-setup | PASS | V2-031 | Supabase mobile |
| RUNTIME-V2-032-check | PASS | V2-032 | Firebase mobile |
| RUNTIME-V2-032-setup | PASS | V2-032 | Firebase mobile |
| RUNTIME-V2-033-check | PASS | V2-033 | Docker MongoDB |
| RUNTIME-V2-033-setup | PASS | V2-033 | Docker MongoDB |
| RUNTIME-V2-034-check | PASS | V2-034 | Docker PostgreSQL |
| RUNTIME-V2-034-setup | PASS | V2-034 | Docker PostgreSQL |
| RUNTIME-V2-035-check | PASS | V2-035 | Express Docker |
| RUNTIME-V2-035-setup | PASS | V2-035 | Express Docker |
| RUNTIME-V2-036-check | PASS | V2-036 | FastAPI Docker |
| RUNTIME-V2-036-setup | PASS | V2-036 | FastAPI Docker |
| RUNTIME-V2-037-check | PASS | V2-037 | Actions enabled |
| RUNTIME-V2-037-setup | PASS | V2-037 | Actions enabled |
| RUNTIME-V2-038-check | PASS | V2-038 | Actions disabled |
| RUNTIME-V2-038-setup | PASS | V2-038 | Actions disabled |
| RUNTIME-V2-039-check | PASS | V2-039 | Publishing disabled |
| RUNTIME-V2-039-setup | PASS | V2-039 | Publishing disabled |
| RUNTIME-V2-040-check | PASS | V2-040 | Private repository selection |
| RUNTIME-V2-040-setup | PASS | V2-040 | Private repository selection |
| RUNTIME-V2-041-check | PASS | V2-041 | Public repository selection |
| RUNTIME-V2-041-setup | PASS | V2-041 | Public repository selection |
| RUNTIME-VUE-AUTH-check | PASS | VUE-AUTH | Vue TypeScript authentication and validation |
| RUNTIME-VUE-AUTH-setup | PASS | VUE-AUTH | Vue TypeScript authentication and validation |
| RUNTIME-VUE-CHART-check | PASS | VUE-CHART | Vue chart and forms |
| RUNTIME-VUE-CHART-setup | PASS | VUE-CHART | Vue chart and forms |
| RUNTIME-VUE-TAILWIND-TS-check | PASS | VUE-TAILWIND-TS | Vue TypeScript Tailwind |
| RUNTIME-VUE-TAILWIND-TS-setup | PASS | VUE-TAILWIND-TS | Vue TypeScript Tailwind |

## Live and supplemental checks

| Test | Status | Configuration | Description |
|---|---|---|---|
| TC-A01 | PASS | torquechain | Frontend TypeScript and production build |
| TC-A02 | PASS | torquechain | Express TypeScript build |
| TC-A03 | PASS | torquechain | Python environment and model inference tests |
| TC-A04 | PASS | torquechain | Hardhat compilation |
| TC-A05 | PASS | torquechain | Local chain starts and registry deploys |
| TC-A06 | PASS | torquechain | Independent AI and main API start with live MongoDB |
| TC-A07 | PASS | torquechain | Legacy and versioned health and unknown route |
| TC-A08 | PASS | torquechain | Registration, session identity and CSRF enforcement |
| TC-A09 | PASS | torquechain | Backend ownership denies unauthorized resource and admin access |
| TC-A10 | PASS | torquechain | Synthetic document upload and SHA-256 metadata |
| TC-A11 | PASS | torquechain | Unregistered document state |
| TC-A12 | PASS | torquechain | On-chain registration and retry-safe repeat |
| TC-A13 | PASS | torquechain | Original matches registered fingerprint |
| TC-A14 | PASS | torquechain | Modified copy produces mismatch |
| TC-A15 | PASS | torquechain | Synthetic dyno validation and inference contract |
| TC-A16 | PASS | torquechain | Authenticated PDF report infrastructure |
| TC-A17 | PASS | torquechain | Blockchain outage is unavailable, not mismatch |
| TC-A18 | PASS | torquechain | AI outage preserves API health and reports unavailability |
| TC-A19 | PASS | torquechain | Logout invalidates server session |
| TC-A20 | PASS | torquechain | Docker Compose configuration validates |
| TC-A21 | PASS | torquechain | No private keys or real credentials in example files |
| V3-014-016 | PASS | torquechain | Live persistent sessions, role boundaries, resource grants, expiry, revocation and public-role rejection |
| V3-018 | PASS | torquechain | Supabase SDK storage adapter against private isolated HTTP provider fixture |
| V3-050 | PASS | torquechain | Root dev:all starts and shuts down all four real service process groups |
| SHELL-01 | PASS | generator | Bash syntax of modular and standalone launchers |
| SHELL-02 | PASS | generator | ShellCheck diagnostics |
| DIST-01 | PASS | generator | Reproducible standalone archive |
| BROWSER-01 | PASS | torquechain | Chromium dashboard chart and responsive layout |
| AI-TRAIN | PASS | torquechain | Reproducible synthetic training |
| AI-EVALUATE | PASS | torquechain | Grouped held-out synthetic evaluation |
| CHAIN-01 | PASS | torquechain | Compilation and live local registrar tests |
| DB-MONGO | PASS | torquechain | Live dedicated MongoDB integration tests |
| DB-POSTGRES | PASS | torquechain | Live dedicated pg integration tests |
| DB-PYMONGO | PASS | torquechain | Live PyMongo integration tests |
| DB-PSYCOPG | PASS | torquechain | Live Psycopg integration tests |
| DOCKER-01 | PASS | torquechain-docker | Validate selected multi-service Compose |
| DOCKER-02 | PASS | torquechain-docker | Build generated API, AI and chain images |
| DOCKER-03 | PASS | torquechain-docker | Start and wait for actual container health |
| DOCKER-04 | PASS | torquechain-docker | API reaches MongoDB, AI and chain by service DNS |
| V3-019 | PASS | extended | Express and independent FastAPI run simultaneously |
| SEED-01 | PASS | extended | MongoDB and pg seeds are idempotent on dedicated development fixtures |
| V3-036 | PASS | extended | Generated multi-service CI has selected jobs and real dedicated database wiring |
| V3-037 | PASS | extended | Clean reference README commands match generated scripts and source contains no local secrets |
| V3-041 | PASS | extended | Second TorqueChain workspace completed clean setup and all component checks |
| DB-PRISMA | PASS | PRISMA-TS | Live Prisma 7 migration, generation, model seed idempotency and integration test |
| BROWSER-AUTH | PASS | torquechain | Real Chromium registration, login, persistent session, logout and chart navigation |
| AUDIT-01 | FAIL | torquechain | Root dependency security command with real npm and Python audit sources |
| BROWSER-AUTH-react | PASS | torquechain | Real Chromium registration, login, persistent session and logout through react |
| BROWSER-AUTH-vue | PASS | vue-auth | Real Chromium registration, login, persistent session and logout through vue |
| DIST-02 | PASS | generator | Reproducible clean source archive and extracted TorqueChain generation |

## Evidence and scope

- results.json includes expected/actual outcome, status, versions, failure reason and live/mock classification for each execution record.
- results/generator.jsonl records CLI, source, filesystem, presets, cancellation and publishing-double tests.
- results/matrix.jsonl records every enumerated legacy topology and rejected configuration with its reason.
- results/model-count.json and model-valid-groups.json describe the complete factored categorical model.
- results/runtime-records/ stores independently resumable case results. Installation logs are retained under .work/runtime.
- Supabase is tested through an isolated HTTP provider fixture using its actual SDK. No live cloud account, public blockchain, GitHub publishing or physical mobile device is claimed.
- Generated GitHub workflows are validated structurally locally, not executed on GitHub.
- Consult KNOWN-LIMITATIONS.md before using this alpha for production.
