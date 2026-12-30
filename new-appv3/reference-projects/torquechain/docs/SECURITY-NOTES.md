# Dependency audit release gate

The recorded Hardhat 3.25.0 toolchain depends on Zod 3, which is flagged by GHSA-mrhx-c7xc-m3w5. npm run security intentionally returns failure for this unresolved upstream advisory. Do not force a breaking Zod 4 override or suppress the audit. Keep the chain local and do not expose development tooling to untrusted traffic. This is an alpha, not a production security approval.

The Solidity compiler transitive tmp package is explicitly overridden to reviewed 0.2.7, with contract compilation and local transactions retested. Recheck advisories and compatible upstream releases before deployment.

Source: https://github.com/advisories/GHSA-mrhx-c7xc-m3w5
