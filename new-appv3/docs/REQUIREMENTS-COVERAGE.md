# Required test traceability

These are links to existing execution records, not additional tests or blanket feature-completion claims. PASS means the stated scoped checks passed. Runtime setup/check failures remain visible even if generation passed. See KNOWN-LIMITATIONS.md for unfinished production and UX requirements.

| Requirement | Status | Description | Evidence | Scope |
|---|---|---|---|---|
| V3-001 | PASS | Preset selection | PRESET-torquechain | CLI generation and preset schema |
| V3-002 | PASS | Preset customization | V3-005 | Explicit CLI selection override and round-trip |
| V3-003 | PASS | Configuration export | V3-003 | Exported JSON and import equality |
| V3-004 | PASS | Configuration import | V3-003 | Validated import |
| V3-005 | PASS | Configuration round-trip | V3-005 | Normalized technology selections |
| V3-006 | PASS | Invalid configuration rejection | V3-006 | Unknown keys and conflicting selections |
| V3-007 | PASS | Dry-run without filesystem changes | V3-007 | Filesystem snapshot and no installation |
| V3-008 | PASS | Noninteractive generation | V3-008, V2-044 | Successful generation and missing-name rejection |
| V3-009 | PASS | Environment doctor | V3-009 | Selection-specific diagnostics |
| V3-010 | PASS | Express TypeScript build | TC-A02 | Real compiler |
| V3-011 | PASS | shadcn/ui integration | RUNTIME-PRESET-modern-react-check, TC-A01 | Local editable shadcn-compatible component, configuration and production build; not full component catalog |
| V3-012 | PASS | React Router | BROWSER-AUTH-react | Real browser navigation |
| V3-013 | PASS | Apache ECharts | BROWSER-01 | Chromium canvas and responsive layout |
| V3-014 | PASS | Session authentication | V3-014-016, BROWSER-AUTH-react, BROWSER-AUTH-vue | Live database and browser flows |
| V3-015 | PASS | Role authorization | V3-014-016 | Backend enforcement |
| V3-016 | PASS | Resource access grant | V3-014-016 | Grant, expiry, revocation and read-only registration denial |
| V3-017 | PASS | Local private file storage | TC-A10, TC-A09 | Authorized upload and unauthorized access denial |
| V3-018 | PASS | Supabase storage adapter | V3-018 | Actual SDK with isolated HTTP provider fixture; no live cloud account |
| V3-019 | PASS | Express and independent FastAPI | V3-019 | Both real processes respond simultaneously |
| V3-020 | PASS | AI workspace generation | PRESET-ai-application, RUNTIME-PRESET-ai-application-check | Generation and installed component checks |
| V3-021 | PASS | ML training demonstration | AI-TRAIN | Reproducible synthetic data only |
| V3-022 | PASS | Inference API | TC-A15 | Real independent service requests |
| V3-023 | PASS | Statistical baseline | TC-A03 | MAD unit checks in installed Python environment |
| V3-024 | PASS | Dataset validation | TC-A15 | Synthetic schema validation and rejection tests |
| V3-025 | PASS | Hardhat compilation | TC-A04 | Local pinned compiler |
| V3-026 | PASS | Local contract deployment | TC-A05 | Actual local network; no public network |
| V3-027 | PASS | Fingerprint registration | TC-A12 | Receipt and retry-safe repeat |
| V3-028 | PASS | Unchanged document verification | TC-A13 | Actual local chain |
| V3-029 | PASS | Altered document detection | TC-A14 | Actual local chain |
| V3-030 | PASS | Duplicate identifier rejection | CHAIN-01 | Contract transaction rejection |
| V3-031 | PASS | Unauthorized registrar rejection | CHAIN-01 | Contract transaction rejection |
| V3-032 | PASS | Blockchain unavailable handling | TC-A17 | Stopped actual service |
| V3-033 | PASS | AI unavailable handling | TC-A18 | Stopped actual service |
| V3-034 | PASS | Multi-service Docker configuration | TC-A20 | Docker Compose config command |
| V3-035 | PASS | Container communication | DOCKER-04 | Actual generated images and service DNS |
| V3-036 | PASS | Multi-service CI validation | V3-036 | Local workflow structure and database wiring; not hosted execution |
| V3-037 | PASS | Documentation generation | V3-037 | Reference scripts agree with README; not complete capstone documentation |
| V3-038 | PASS | Conditional commands | V2-001, V2-012, V2-013 | Every generation case asserts selected and disabled service commands |
| V3-039 | PASS | Port collision handling | V3-039 | Duplicate active ports rejected |
| V3-040 | PASS | TorqueChain preset | TC-A01, TC-A06, TC-A10, TC-A12, TC-A15 | Technical foundation only; domain modules remain separate capstone work |
| V3-041 | PASS | Second clean workspace | V3-041 | Independent setup/venv and component checks |
| V3-042 | PASS | Standalone distribution | V3-042, DIST-01 | Sourced/direct generation and reproducible embedded resources |
| V3-043 | PASS | GitHub templates | PRESET-torquechain | Generated artifacts; no remote publishing |
| V3-044 | PASS | Project-management integrity | V3-044 | 60 original issues, 285 points, dependency order and cycles |
| V3-045 | PASS | Existing destination rejection | V2-042 | Directory and dangling symlink rejection |
| V3-046 | PASS | Interrupted installation | V3-046 | Isolated command double sends interrupt; source preserved |
| V3-047 | PASS | Secret exclusion | V3-047, TC-A21 | Ignore rules and example values; no real credentials committed |
| V3-048 | PASS | Incompatible frameworks | V3-006, V3-051 | React/Vue compatibility validation |
| V3-049 | PASS | Disabled service command exclusion | V2-001, V2-012, V2-013 | Conditional script assertions across generated cases |
| V3-050 | PASS | Full application shutdown | V3-050 | Real four-service process-group startup and SIGINT cleanup |
| V2-001 | PASS | V2-001: React only validates and generates | V2-001, RUNTIME-V2-001-setup, RUNTIME-V2-001-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-002 | PASS | V2-002: Vue only validates and generates | V2-002, RUNTIME-V2-002-setup, RUNTIME-V2-002-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-003 | PASS | V2-003: React JavaScript validates and generates | V2-003, RUNTIME-V2-003-setup, RUNTIME-V2-003-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-004 | PASS | V2-004: React TypeScript validates and generates | V2-004, RUNTIME-V2-004-setup, RUNTIME-V2-004-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-005 | PASS | V2-005: Vue JavaScript validates and generates | V2-005, RUNTIME-V2-005-setup, RUNTIME-V2-005-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-006 | PASS | V2-006: Vue TypeScript validates and generates | V2-006, RUNTIME-V2-006-setup, RUNTIME-V2-006-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-007 | PASS | V2-007: React Tailwind validates and generates | V2-007, RUNTIME-V2-007-setup, RUNTIME-V2-007-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-008 | PASS | V2-008: Vue Tailwind validates and generates | V2-008, RUNTIME-V2-008-setup, RUNTIME-V2-008-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-009 | PASS | V2-009: Expo only validates and generates | V2-009, RUNTIME-V2-009-setup, RUNTIME-V2-009-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-010 | PASS | V2-010: React and Expo validates and generates | V2-010, RUNTIME-V2-010-setup, RUNTIME-V2-010-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-011 | PASS | V2-011: Vue and Expo validates and generates | V2-011, RUNTIME-V2-011-setup, RUNTIME-V2-011-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-012 | PASS | V2-012: Express only validates and generates | V2-012, RUNTIME-V2-012-setup, RUNTIME-V2-012-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-013 | PASS | V2-013: FastAPI only validates and generates | V2-013, RUNTIME-V2-013-setup, RUNTIME-V2-013-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-014 | PASS | V2-014: Express MongoDB validates and generates | V2-014, RUNTIME-V2-014-setup, RUNTIME-V2-014-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-015 | PASS | V2-015: Express PostgreSQL pg validates and generates | V2-015, RUNTIME-V2-015-setup, RUNTIME-V2-015-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-016 | PASS | V2-016: Express PostgreSQL Prisma validates and generates | V2-016, RUNTIME-V2-016-setup, RUNTIME-V2-016-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-017 | PASS | V2-017: FastAPI MongoDB validates and generates | V2-017, RUNTIME-V2-017-setup, RUNTIME-V2-017-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-018 | PASS | V2-018: FastAPI PostgreSQL validates and generates | V2-018, RUNTIME-V2-018-setup, RUNTIME-V2-018-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-019 | PASS | V2-019: React Express MongoDB validates and generates | V2-019, RUNTIME-V2-019-setup, RUNTIME-V2-019-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-020 | PASS | V2-020: React Express PostgreSQL validates and generates | V2-020, RUNTIME-V2-020-setup, RUNTIME-V2-020-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-021 | PASS | V2-021: React FastAPI MongoDB validates and generates | V2-021, RUNTIME-V2-021-setup, RUNTIME-V2-021-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-022 | PASS | V2-022: React FastAPI PostgreSQL validates and generates | V2-022, RUNTIME-V2-022-setup, RUNTIME-V2-022-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-023 | PASS | V2-023: Vue Express MongoDB validates and generates | V2-023, RUNTIME-V2-023-setup, RUNTIME-V2-023-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-024 | PASS | V2-024: Vue FastAPI PostgreSQL validates and generates | V2-024, RUNTIME-V2-024-setup, RUNTIME-V2-024-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-025 | PASS | V2-025: Mobile Express validates and generates | V2-025, RUNTIME-V2-025-setup, RUNTIME-V2-025-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-026 | PASS | V2-026: Mobile FastAPI validates and generates | V2-026, RUNTIME-V2-026-setup, RUNTIME-V2-026-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-027 | PASS | V2-027: Web mobile Express validates and generates | V2-027, RUNTIME-V2-027-setup, RUNTIME-V2-027-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-028 | PASS | V2-028: Web mobile FastAPI validates and generates | V2-028, RUNTIME-V2-028-setup, RUNTIME-V2-028-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-029 | PASS | V2-029: Supabase web validates and generates | V2-029, RUNTIME-V2-029-setup, RUNTIME-V2-029-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-030 | PASS | V2-030: Firebase web validates and generates | V2-030, RUNTIME-V2-030-setup, RUNTIME-V2-030-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-031 | PASS | V2-031: Supabase mobile validates and generates | V2-031, RUNTIME-V2-031-setup, RUNTIME-V2-031-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-032 | PASS | V2-032: Firebase mobile validates and generates | V2-032, RUNTIME-V2-032-setup, RUNTIME-V2-032-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-033 | PASS | V2-033: Docker MongoDB validates and generates | V2-033, RUNTIME-V2-033-setup, RUNTIME-V2-033-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-034 | PASS | V2-034: Docker PostgreSQL validates and generates | V2-034, RUNTIME-V2-034-setup, RUNTIME-V2-034-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-035 | PASS | V2-035: Express Docker validates and generates | V2-035, RUNTIME-V2-035-setup, RUNTIME-V2-035-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-036 | PASS | V2-036: FastAPI Docker validates and generates | V2-036, RUNTIME-V2-036-setup, RUNTIME-V2-036-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-037 | PASS | V2-037: Actions enabled validates and generates | V2-037, RUNTIME-V2-037-setup, RUNTIME-V2-037-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-038 | PASS | V2-038: Actions disabled validates and generates | V2-038, RUNTIME-V2-038-setup, RUNTIME-V2-038-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-039 | PASS | V2-039: Publishing disabled validates and generates | V2-039, RUNTIME-V2-039-setup, RUNTIME-V2-039-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-040 | PASS | V2-040: Private repository selection validates and generates | V2-040, RUNTIME-V2-040-setup, RUNTIME-V2-040-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-041 | PASS | V2-041: Public repository selection validates and generates | V2-041, RUNTIME-V2-041-setup, RUNTIME-V2-041-check | Generation plus installed component checks; publishing behavior uses separate isolated command doubles |
| V2-042 | PASS | V2-042 existing destination and dangling symlink rejected | V2-042 | Generator safety/compatibility assertions; see original record for doubles |
| V2-043 | PASS | V2-043 invalid names and shell injection rejected | V2-043 | Generator safety/compatibility assertions; see original record for doubles |
| V2-044 | PASS | V2-044 parent directory with spaces | V2-044 | Generator safety/compatibility assertions; see original record for doubles |
| V2-045 | PASS | V2-045 sourcing leaves shell options, cwd and traps intact; successful newapp enters output | V2-045 | Generator safety/compatibility assertions; see original record for doubles |
| V2-046 | PASS | V2-046 direct invocation supports arguments | V2-046 | Generator safety/compatibility assertions; see original record for doubles |
| V2-047 | PASS | V2-047 cancellation and EOF | V2-047 | Generator safety/compatibility assertions; see original record for doubles |
| V2-048 | PASS | V2-048 optional tools are not required with no-install | V2-048 | Generator safety/compatibility assertions; see original record for doubles |
| V2-049 | PASS | V2-049 failed installation preserves recovery source and never publishes | V2-049 | Generator safety/compatibility assertions; see original record for doubles |
| V2-050 | PASS | V2-050 setup environment rerun preserves local edits and shares internal tokens | V2-050 | Generator safety/compatibility assertions; see original record for doubles |
| V2-051 | PASS | V2-051 editor operations are opt-in and scoped to selected recommendations | V2-051 | Generator safety/compatibility assertions; see original record for doubles |
| V2-052 | PASS | V2-052 sourced errors return control without changing caller state | V2-052 | Generator safety/compatibility assertions; see original record for doubles |
