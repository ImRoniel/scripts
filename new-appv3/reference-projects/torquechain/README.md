# torquechain

TorqueChain: A Blockchain-Based Automotive Modification Tracking and AI Performance Analytics System

## Selected architecture

modular-services, classic layout. Frontend: react (typescript). Main backend: express (typescript). Database: mongodb, mongoose. Authentication: session / grants. Storage: supabase.

| Service | Directory | Runtime | Host port |
|---|---|---|---|
| front | client/ | node | 5173 |
| back | server/ | node | 5000 |
| ai | ai-service/ | python | 8000 |
| chain | blockchain/ | node | 8545 |

## Setup

Use Node.js 24 LTS or Node.js 22.18+ and npm. Python 3.12+ with venv/ensurepip is required; CI uses Python 3.13.

Run `npm run setup`. It installs each selected service, creates missing local environment files and generates local session/internal-service secrets. Existing environment values are preserved. Setup is repeatable; failed installations can be retried. Commit generated package-lock.json files after reviewing changes. Python requirements pin direct dependencies; record a resolved lock for production.

Set DATABASE_URL in the backend .env. Start the local database with `docker compose up -d db`. The default database has a _dev suffix. Use a separate _test database for integration tests; tests never delete a supplied production database. MongoDB Atlas or hosted PostgreSQL can replace the local URL.

Run `npm run dev` for host development. Use `npm run dev:all` to include all development processes. Ctrl+C stops owned child process groups. Port conflicts are reported; stop the other process or edit ports in newapp.config.json and regenerate a new project. Do not overwrite an existing project.

## Commands

- `npm run setup`
- `npm run doctor`
- `npm run format`
- `npm run test:front`
- `npm run check:front`
- `npm run dev:front`
- `npm run test:back`
- `npm run check:back`
- `npm run dev:back`
- `npm run db:seed`
- `npm run test:ai`
- `npm run check:ai`
- `npm run dev:ai`
- `npm run ai:train`
- `npm run ai:evaluate`
- `npm run test:chain`
- `npm run check:chain`
- `npm run dev:chain`
- `npm run chain:compile`
- `npm run chain:deploy`
- `npm run dev`
- `npm run dev:all`
- `npm run build`
- `npm run lint`
- `npm run test`
- `npm run check`
- `npm run verify`
- `npm run security`
- `npm run test:e2e`

## API and environments

Health: GET /api/health (legacy compatibility) and /api/v1/health; liveness /health; readiness /ready. Health reports database state separately. Requests to missing routes return JSON. Initial OpenAPI health contract: /api/v1/openapi.json.

Session routes: /api/v1/auth/csrf, /auth/register, /auth/login, /auth/logout, /auth/me. Obtain a CSRF token before unsafe requests, send X-CSRF-Token and include cookies. Public registration always receives OWNER. Persistent identities and sessions require the configured database. Generic /resources routes demonstrate ownership and live grants. Administrators have no automatic file access. Production requires HTTPS, a strong SESSION_SECRET, explicit CLIENT_ORIGIN and reviewed proxy settings. Cross-site cookies require an explicit deployment review; the default same-site deployment uses SameSite=Lax.

Private files default to STORAGE_PROVIDER=local under ignored .data/files. Supabase selection includes an adapter, but external operation requires STORAGE_PROVIDER=supabase plus server-only URL, service-role key and an existing private bucket. Missing credentials are UNCONFIGURED; connection errors are failures. Never expose service-role keys in VITE_ or EXPO_PUBLIC_ variables. PDF generation is an example authenticated report, not the capstone report workflow.

Start the local chain with `npm run dev:chain`. In a second terminal run `npm run chain:compile` and `npm run chain:deploy`, copy the deployment address into server/.env CONTRACT_ADDRESS, then restart the API. Registry verification distinguishes VERIFIED, MISMATCH, UNREGISTERED, PENDING and UNAVAILABLE. Network failure is not evidence of changed bytes. Restarting the chain requires redeployment. No public testnet or real cryptocurrency is needed.

AI contracts: GET /health, GET /internal/model-info, POST /internal/validate, /internal/analyze, /internal/trends. Internal calls use X-Internal-Token. Setup shares AI_INTERNAL_TOKEN with the API. Models and datasets are synthetic demonstrations. Run `npm run ai:train` and `npm run ai:evaluate`; inspect grouped splits and metrics before making any research claims. Never load uploaded joblib/pickle artifacts.

## Tests

`npm run check` runs selected lint, builds and unit tests. Live database integration tests require TEST_DATABASE_URL ending in _test. Test doubles in unit tests are not evidence of database connectivity. Install a browser using `npx playwright install chromium`, then run `npm run test:e2e`. `npm run security` audits dependencies; a failed external audit does not mean a clean result.

## Docker

Run `node scripts/setup.mjs --env-only`, then `docker compose config --quiet` and `docker compose up --build`. Stop with `docker compose down`; ordinary shutdown preserves named volumes. Development credentials and host loopback mappings are for local use only. Internal services use Compose DNS, never container localhost. Do not run host and container APIs on the same port. Full frontend Docker uses the Vite development server; use a static host for production.

## Deployment and limitations

For Vercel, choose the frontend directory, build command npm run build and output dist. Set VITE_API_URL to the API origin. Browser routing requires the supplied SPA rewrite. Set backend CLIENT_ORIGIN to the exact browser origin. API and AI hosts must provide persistent storage where needed, TLS and environment secrets. Cloud resources are not created automatically.

This is a technical foundation, not a finished business application. Review docs/architecture for domain boundaries. Authentication recovery, email verification and production operations need project-specific implementation. Synthetic results must never be reported as real research outcomes.
