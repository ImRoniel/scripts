# NEWAPP V3 architecture

`newapp.sh` → Bash command boundary → Node CLI → prompt/configuration → normalization/resolution → validation → plan → renderer → installer → verifier → opt-in publishing → summary.

The CLI uses argument arrays, never evaluates configuration as shell code, and rejects unknown keys. All target writes are relative to a newly created project root. Existing destinations, including dangling symlinks, are rejected. Dry-run completes before any filesystem mutation or install. Interrupted installs retain source and a failure marker for `npm run setup` recovery.

Technology choices live in a versioned registry; presets are editable JSON. Templates contain reusable application source. Generators compose templates and manifests without resolving packages at generation time. Release packaging embeds only an allowlisted set of source resources in a reproducible standalone Bash artifact.

Generated applications use independently installable service directories and a root process coordinator. Docker uses service DNS; host development uses configurable loopback ports. Unit fixtures are separated from live database/chain checks. Authentication owns identity, role permissions and resource grants; storage never relies on client-side visibility for authorization.

TorqueChain follows the supplied master: one Express authority, private files, specialized Python analytics and an external ledger adapter. Domain backlog items remain planned capstone work. Synthetic measurements and local chain evidence do not establish real-world model quality or original-document truth.
