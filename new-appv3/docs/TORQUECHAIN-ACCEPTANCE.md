# TorqueChain acceptance evidence

The supplied master was inspected and its 60 issues, 285 story points, six sprints and dependency order were extracted. TC-015 precedes TC-013; dependencies have no detected cycle. Technical foundations are not completed capstone modules.

## Live host acceptance

`tests/acceptance.mjs` runs against an isolated generated project, disposable MongoDB database, independent FastAPI and local Hardhat network. The API uses persistent sessions and private local storage. No public testnet or real cryptocurrency is used.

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

## Additional evidence

| Test | Status | Configuration | Description |
|---|---|---|---|
| V3-014-016 | PASS | torquechain | Live persistent sessions, role boundaries, resource grants, expiry, revocation and public-role rejection |
| V3-018 | PASS | torquechain | Supabase SDK storage adapter against private isolated HTTP provider fixture |
| V3-050 | PASS | torquechain | Root dev:all starts and shuts down all four real service process groups |
| BROWSER-01 | PASS | torquechain | Chromium dashboard chart and responsive layout |
| AI-TRAIN | PASS | torquechain | Reproducible synthetic training |
| AI-EVALUATE | PASS | torquechain | Grouped held-out synthetic evaluation |
| CHAIN-01 | PASS | torquechain | Compilation and live local registrar tests |
| DOCKER-01 | PASS | torquechain-docker | Validate selected multi-service Compose |
| DOCKER-02 | PASS | torquechain-docker | Build generated API, AI and chain images |
| DOCKER-03 | PASS | torquechain-docker | Start and wait for actual container health |
| DOCKER-04 | PASS | torquechain-docker | API reaches MongoDB, AI and chain by service DNS |
| AUDIT-01 | FAIL | torquechain | Root dependency security command with real npm and Python audit sources |
| BROWSER-AUTH-react | PASS | torquechain | Real Chromium registration, login, persistent session and logout through react |
| BROWSER-AUTH-vue | PASS | vue-auth | Real Chromium registration, login, persistent session and logout through vue |

## Reproduce

Generate a fresh TorqueChain project inside .work, run its `npm run setup`, then run `node tests/acceptance.mjs .work/<project>`. The suite expects disposable MongoDB at 127.0.0.1:29117 and reserves API 29500, AI 29800 and chain 29545. It deletes only newapp_acceptance_test. Other suites use separate explicitly named test databases.

`node tests/docker.mjs` generates its own isolated Compose project and deletes only that test project's volumes on completion. Ordinary generated-project shutdown must not use --volumes unless data deletion is intended.

## Boundaries

Frontend/server builds and actual local service requests are verified separately from installation records. Browser chart rendering is an actual Chromium check. Supabase external behavior is an isolated HTTP test double using its real SDK, not a live cloud-provider success. Full Docker build/communication is claimed only for a passing DOCKER-02 through DOCKER-04 record. No private credentials were committed or published; ignore rules and blank credential examples are tested. Production operation, capstone domains, hosted CI, cloud deployment and research accuracy remain outside this acceptance result.
