# Troubleshooting

## Firebase reports a Node runtime conflict

Use Node.js 24.12+ for Firebase 13.5.1. Its nested client packages require that baseline even though the umbrella package has no engine field. Switch with your preferred existing runtime manager; NEWAPP does not replace the global Node binary. Other compatible stacks continue to support Node 22.18+.

## Security audit reports Hardhat/Zod

The pinned Hardhat 3 toolchain still requires Zod 3, while the advisory requires Zod 4.6.6+. Do not apply `npm audit fix --force` blindly or suppress the failed audit. Keep local chain tooling off public interfaces and review a compatible upstream release before production use. See DEPENDENCIES.md and generated docs/SECURITY-NOTES.md.

## Fixture refresh changes a dependency lock

`scripts/refresh-fixture.mjs` is for generator-owned test directories only. If a deliberate dependency/override update causes `npm ci` to reject an old fixture lock, run `npm install` in that affected fixture service, inspect the lock change, then rerun setup and checks. Normal project generation never overwrites an existing project or rewrites its lock silently.

## Package downloads fail

Read the actual npm/pip error before retrying. Setup preserves source and edited .env files. Rerun `npm run setup` after resolving connectivity. The test environment required process-local IPv4 settings:

```bash
NODE_OPTIONS='--dns-result-order=ipv4first --no-network-family-autoselection' npm run setup
```

If npm reports ETARGET for a version shown in current official metadata, refresh stale cached metadata with `npm view PACKAGE@VERSION version --prefer-online`. Do not substitute an arbitrary version or disable tests. NEWAPP does not alter global npm or shell configuration.

## Database is not connected

Start the selected local database and check DATABASE_URL. Compose uses `db` as its hostname; host development uses 127.0.0.1 and the configured published port. Readiness returns 503 when the database is unavailable. Authentication requires a working persistent database.

## API is unreachable on a phone

A phone's 127.0.0.1 is the phone. Use the computer LAN address, allow the development port on a trusted network, and bind HOST accordingly. WSL may require forwarding. Restart Expo after environment changes.

## CSRF, session or CORS failure

Fetch `/auth/csrf` before POST requests, include cookies and send the returned X-CSRF-Token. Use the exact configured browser origin. Login regenerates the session and CSRF token. Production cookies require HTTPS. Default SameSite=Lax assumes a same-site deployment; adapt cross-site hosting deliberately.

## Blockchain unavailable

Check RPC reachability, CHAIN_ID and CONTRACT_ADDRESS. A restarted Hardhat node loses its state; redeploy and restart the API with the new address. Do not interpret UNAVAILABLE as document alteration. Public testnet deployment is manual and opt-in.

## Python virtual environment missing

Use Python 3.12+ with venv and ensurepip. The system Python need not have global pip. Setup uses `.venv/bin/python -m pip`. No sudo or global package installation is required by normal generation.

## Existing destination

Choose a new directory. Existing directories and dangling symlinks are intentionally rejected, including during dry-run. A failed install remains inspectable and can be repaired with `npm run setup` inside that generated project.
