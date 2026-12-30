# Extending NEWAPP

1. Add versioned metadata to registry/dependencies.json after verifying official metadata and installing compatible versions.
2. Add configuration keys to defaults, dimensions and compatibility rules in core/config.mjs. Unknown keys are rejected.
3. Update scripts/build-registry.mjs and regenerate the schema/registry with `npm run registry`.
4. Implement reusable source under templates/ and a focused generator under generators/. `write()` enforces target-relative paths and refuses overwrites.
5. Add service definitions in core/config.mjs and route them through core/generate.mjs.
6. Register only commands that have an implementation, then add Docker, CI and documentation handling.
7. Add meaningful generation, runtime and interaction tests. Update the symbolic model factors when compatibility rules change; independent factors must not introduce cross-factor constraints.
8. Run tests, update the compatibility inventory and rebuild the standalone release twice to verify reproducibility.

Bash owns invocation and the shell boundary. Node is used for structured configuration and rendering to avoid eval and quoting-heavy generated code. Imported content must never become a shell command. External operations belong exclusively in the opt-in publishing module.

Keep test outputs inside .work. Test doubles must be labeled. New runtime coverage must not overwrite unrelated user directories or run cleanup against unvalidated external databases.
