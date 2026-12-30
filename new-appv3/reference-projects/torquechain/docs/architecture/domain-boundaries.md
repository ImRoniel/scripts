# TorqueChain domain boundaries

Source: supplied TorqueChain-Master.docx, Planning edition 1.0, 28 December 2026.

Planned collections: users, vehicles, vehicleAccess, modifications, configurations, tuningRecords, documents, blockchainRecords, verificationLogs, dynoRuns, analysisResults, reports, auditLogs. The generator implements reusable identity/resource/file foundations, not all domain collection workflows.

Planned modules: authentication and authorization; user management; Digital Vehicle Passport; modification management; configuration management; ECU tuning record management; document/blockchain verification; dyno performance; AI analytics; reports/audit. TC-015 vehicle ownership precedes TC-013 role and resource checks. Generic resource endpoints require adaptation to vehicle ownership and validated cross-collection references.

Preserve versioned configurations and predecessor identifiers. Grants narrow role permissions, never expand them. Administrators have no default vehicle-file access. Do not implement real ECU flashing, hardware control or live OBD-II. A matching fingerprint establishes unchanged bytes, not original truth. Linear regression uses eligible session summaries, not a straight line fitted to a torque curve. No successful capstone or research outcome is claimed.
