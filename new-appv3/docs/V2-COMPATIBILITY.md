# V2 migration inventory

V2 has 18 shell functions: `_na_pick`, `_na_yes`, `_na_cloud`, `_na_frontend`, `_na_api`, `_na_mobile`, `_na_prisma`, `_na_express`, `_na_fastapi`, `_na_env`, `_na_script`, `_na_scripts`, `_na_actions`, `_na_docker`, `_na_vscode`, `_na_readme`, `_na_build`, `newapp` (plus generated source functions inside heredocs). The original is recoverable in `baseline/newapp-v2.sh`.

| V2 behavior | V3 owner | Regression identifiers |
|---|---|---|
| Name → web → mobile → language → Tailwind → API → database → Prisma → cloud → Docker → CI → publish prompts | core/prompts.mjs Quick Start | V2-001–041, V2-047 |
| React/Vue Vite JS/TS, Tailwind 4, health display, `/api` proxy | generators/frontend.mjs | V2-001–008, V2-019–024 |
| Expo JS/TS, Android export, environment API URL, phone networking guidance | generators/mobile.mjs | V2-009–011, V2-025–028, V2-031–032 |
| Express 5 controllers/routes/services/models, JSON errors and HTTP health tests | generators/backend.mjs | V2-012, V2-014–016, V2-019–020, V2-023 |
| FastAPI/Uvicorn, venv, requirements, Ruff, Pytest | generators/python.mjs | V2-013, V2-017–018, V2-021–022, V2-024 |
| Mongoose, pg, Prisma 7, PyMongo, Psycopg; separate database health | generators/database.mjs | V2-014–024 |
| Prisma generate/migrate/deploy/validate, DIRECT_URL, example Note | generators/database.mjs | V2-016 |
| Supabase/Firebase public client SDK, unconfigured null exports | generators/cloud.mjs | V2-029–032 |
| Conditional root scripts, setup-env, npm auditing, concurrent processes, Oxlint | generators/tooling.mjs, templates/project | V2-050, V3-038, V3-050 |
| Docker backend + database, persistent volumes, loopback host bindings | generators/devops.mjs | V2-033–036 |
| GitHub Actions, private/public gh publishing and authentication checks | generators/devops.mjs, core/publish.mjs | V2-037–041 |
| README, gitignore, .env.example and local .env creation | generators/documentation.mjs, setup script | V2-050, V3-047 |
| Relevant VS Code recommendations, optional extension install/open | generators/devops.mjs, core/publish.mjs | V2-051 |
| Name regex, existing-directory/symlink rejection, quoted paths | core/config.mjs, core/planner.mjs | V2-042–044 |
| Source/execute/newapp, successful source changes directory, failure returns | newapp.sh, core/cli.sh | V2-045–049 |
| Node 24 or Node 22.18+, Python only for selected services, optional tools | core/doctor.mjs | V2-048 |

Test identifiers are requirements, not assertions of passing coverage. See TEST-RESULTS.md and results.json for actual execution evidence. V2 failure handling left an inspectable partial project; V3 preserves failed installations with explicit recovery commands and prevents publishing after failure.
