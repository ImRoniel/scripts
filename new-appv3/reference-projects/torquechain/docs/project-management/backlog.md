# TorqueChain backlog

Extracted from the supplied master. Estimates are planned work, not completed functionality.

## TC-001 — Scope

Sprint 1 · 3 points · P0 · M1 (confirm assignment)

Dependencies: none

Acceptance: Map six objectives and exclusions to testable requirements.

## TC-002 — Literature

Sprint 1 · 5 points · P0 · M4 (confirm assignment)

Dependencies: none

Acceptance: Record sources, overlaps and defensible gaps.

## TC-003 — Monorepo

Sprint 1 · 3 points · P0 · M1 (confirm assignment)

Dependencies: none

Acceptance: Create web, API, AI, chain and docs folders.

## TC-004 — Environment

Sprint 1 · 3 points · P0 · M1 (confirm assignment)

Dependencies: TC-003

Acceptance: All members reproduce setup and run smoke tests.

## TC-005 — Database design

Sprint 1 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-001

Acceptance: Review ERD, ownership, stores and diagrams.

## TC-006 — Wireframes

Sprint 1 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-001

Acceptance: Cover four roles and core workflows.

## TC-007 — Hardhat trial

Sprint 1 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-003

Acceptance: Register a file and distinguish altered bytes.

## TC-008 — Dataset review

Sprint 1 · 5 points · P0 · M4 (confirm assignment)

Dependencies: none

Acceptance: Inspect schema and rights or demonstrate a simulation fallback.

## TC-009 — AI trial

Sprint 1 · 5 points · P0 · M4 (confirm assignment)

Dependencies: TC-008

Acceptance: Reproduce anomaly scores with a fixed seed.

## TC-010 — React shell

Sprint 1 · 3 points · P0 · M2 (confirm assignment)

Dependencies: TC-003, TC-006

Acceptance: Navigate responsive pages without runtime errors.

## TC-011 — MongoDB

Sprint 2 · 3 points · P0 · M3 (confirm assignment)

Dependencies: TC-004, TC-005

Acceptance: Connect to test DB and verify required indexes.

## TC-012 — Authentication

Sprint 2 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-011

Acceptance: Hash passwords, reject duplicates and invalidate logout sessions.

## TC-013 — Role checks

Sprint 2 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-012, TC-015

Acceptance: Build TC-015 first. Implement basic grant and revoke. Deny cross-vehicle reads and writes.

## TC-014 — Sign-in screens

Sprint 2 · 3 points · P0 · M2 (confirm assignment)

Dependencies: TC-010

Acceptance: Show validation, errors and loading feedback.

## TC-015 — Vehicle API

Sprint 2 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-011, TC-012

Acceptance: Owner creates, reads, updates and archives a vehicle with baseline.

## TC-016 — Passport UI

Sprint 2 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-010, TC-015

Acceptance: Display the correct vehicle and authorized history.

## TC-017 — Parts API

Sprint 2 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-013, TC-015

Acceptance: Record installation and removal without losing history.

## TC-018 — Versioning

Sprint 2 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-017

Acceptance: Create a new setup on change and preserve prior snapshots.

## TC-019 — Timeline

Sprint 2 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-016, TC-018

Acceptance: Display ordered changes and open historical setups.

## TC-020 — Standard data

Sprint 2 · 8 points · P0 · M4 (confirm assignment)

Dependencies: TC-008, TC-009

Acceptance: Rebuild runs with source, units, IDs and validation checks.

## TC-021 — ECU API

Sprint 3 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-013, TC-018

Acceptance: Link tuner revisions to new configurations.

## TC-022 — ECU screen

Sprint 3 · 3 points · P0 · M2 (confirm assignment)

Dependencies: TC-021

Acceptance: Show authorized versions and their dates.

## TC-023 — File storage

Sprint 3 · 3 points · P0 · M3 (confirm assignment)

Dependencies: TC-011

Acceptance: Deny anonymous reads and verify authorized retrieval.

## TC-024 — Upload checks

Sprint 3 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-013, TC-023

Acceptance: Reject invalid type or size and store approved originals.

## TC-025 — SHA-256

Sprint 3 · 3 points · P0 · M3 (confirm assignment)

Dependencies: TC-024

Acceptance: Equal bytes match. Altered test copies differ.

## TC-026 — Contract

Sprint 3 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-007

Acceptance: Reject overwrites and unauthorized registrations.

## TC-027 — Ethers integration

Sprint 3 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-025, TC-026

Acceptance: Save confirmed receipt, chain and contract against the correct file.

## TC-028 — Verify and retry

Sprint 3 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-027

Acceptance: Distinguish all five outcomes and prevent duplicate retries.

## TC-029 — Evidence UI

Sprint 3 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-024, TC-028

Acceptance: Display status, timestamp and transaction when available.

## TC-030 — Label anomalies

Sprint 3 · 8 points · P0 · M4 (confirm assignment)

Dependencies: TC-020

Acceptance: Reproduce injected faults and isolate labels from inputs.

## TC-031 — CSV import

Sprint 4 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-018, TC-020

Acceptance: Attach validated rows to the selected setup.

## TC-032 — Measurement checks

Sprint 4 · 3 points · P0 · M3 (confirm assignment)

Dependencies: TC-031

Acceptance: Identify bad rows and incompatible units.

## TC-033 — Comparison API

Sprint 4 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-032

Acceptance: Match hand calculations and handle a zero baseline.

## TC-034 — Dyno charts

Sprint 4 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-031

Acceptance: Render labeled RPM, horsepower and torque series.

## TC-035 — Comparison UI

Sprint 4 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-033, TC-034

Acceptance: Overlay compatible runs and warn on incompatible inputs.

## TC-036 — Baseline

Sprint 4 · 3 points · P0 · M4 (confirm assignment)

Dependencies: TC-030

Acceptance: Reproduce median deviation results on grouped runs.

## TC-037 — Isolation Forest

Sprint 4 · 8 points · P0 · M4 (confirm assignment)

Dependencies: TC-030, TC-036

Acceptance: Lock threshold before scoring unseen runs and retain metrics.

## TC-038 — Regression

Sprint 4 · 3 points · P0 · M4 (confirm assignment)

Dependencies: TC-020

Acceptance: Estimate eligible trends and reject insufficient data.

## TC-039 — FastAPI

Sprint 4 · 5 points · P0 · M4 (confirm assignment)

Dependencies: TC-037, TC-038

Acceptance: Validate inputs and return structured, versioned scores.

## TC-040 — AI integration

Sprint 4 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-033, TC-039

Acceptance: Persist authorized results and handle timeouts.

## TC-041 — Insights UI

Sprint 5 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-035, TC-040

Acceptance: Show flagged range, trend and limits without diagnosis.

## TC-042 — PDF report

Sprint 5 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-028, TC-033, TC-040

Acceptance: Match history, verification and results to source records.

## TC-043 — Grant lifecycle

Sprint 5 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-013, TC-015

Acceptance: Test expiration, duplicate grants and immediate revocation.

## TC-044 — Permission screens

Sprint 5 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-043

Acceptance: Owners manage grants and admins manage accounts within scope.

## TC-045 — Audit events

Sprint 5 · 3 points · P1 · M3 (confirm assignment)

Dependencies: TC-013

Acceptance: Log sensitive operations with secrets excluded.

## TC-046 — Model report

Sprint 5 · 5 points · P0 · M4 (confirm assignment)

Dependencies: TC-037, TC-038

Acceptance: Document sources, splits, parameters, metrics and limitations.

## TC-047 — Test scripts

Sprint 5 · 5 points · P0 · M4 (confirm assignment)

Dependencies: TC-028, TC-040

Acceptance: Cover six objectives and all roles with fixtures.

## TC-048 — Staging

Sprint 5 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-040, TC-042

Acceptance: Verify API, storage, database and AI connectivity.

## TC-049 — Public testnet

Sprint 5 · 5 points · P1 · M3 (confirm assignment)

Dependencies: TC-027

Acceptance: Confirm a demo transaction or record the blocker and retain local evidence.

## TC-050 — MVP review

Sprint 5 · 5 points · P0 · M1 (confirm assignment)

Dependencies: TC-041, TC-042, TC-043, TC-044, TC-045, TC-046, TC-047, TC-048

Acceptance: Pass core journeys, classify defects and freeze features.

## TC-051 — Functional QA

Sprint 6 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-050

Acceptance: Record pass or fail evidence for every objective.

## TC-052 — User evaluation

Sprint 6 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-050

Acceptance: Observe approved tasks and record anonymized feedback.

## TC-053 — Integrity QA

Sprint 6 · 5 points · P0 · M3 (confirm assignment)

Dependencies: TC-050

Acceptance: Deny forbidden actions and reproduce alteration checks.

## TC-054 — Final metrics

Sprint 6 · 5 points · P0 · M4 (confirm assignment)

Dependencies: TC-046

Acceptance: Reproduce results separately by dataset source.

## TC-055 — Release fixes

Sprint 6 · 8 points · P0 · M1 (confirm assignment)

Dependencies: TC-051, TC-052, TC-053

Acceptance: Close and retest all release-blocking defects.

## TC-056 — User manual

Sprint 6 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-050

Acceptance: Verify illustrated steps for all supported roles.

## TC-057 — Manuscript

Sprint 6 · 8 points · P0 · M4 (confirm assignment)

Dependencies: TC-052, TC-054

Acceptance: Reconcile claims, findings and limitations with the build.

## TC-058 — Recovery guide

Sprint 6 · 3 points · P0 · M1 (confirm assignment)

Dependencies: TC-048

Acceptance: Rehearse installation, backup and restoration.

## TC-059 — Defense demo

Sprint 6 · 5 points · P0 · M2 (confirm assignment)

Dependencies: TC-050

Acceptance: Rehearse the full journey and offline fallback.

## TC-060 — Release archive

Sprint 6 · 3 points · P0 · M1 (confirm assignment)

Dependencies: TC-055, TC-056, TC-057, TC-058, TC-059

Acceptance: Tag v1.0.0 with docs, safe fixtures, tests and release notes.
