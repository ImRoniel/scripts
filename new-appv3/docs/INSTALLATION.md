# Installation

The implementation is self-contained under `/home/roniel_cuaresma/scripts/new-appv3`. The existing reference and global installation are unchanged.

## Modular command in the current Bash session

```bash
cd /home/roniel_cuaresma/scripts/new-appv3
source ./newapp.sh
newapp --version
newapp --doctor
newapp
```

Sourcing defines `newapp` without changing shell options, traps or the current directory. Successful generation intentionally enters the new project, matching V2. No shell startup file is modified.

## Standalone installation under a separate command

Build and test the release first. The following manual commands deliberately use `newapp-v3` so an existing `newapp` command is not overwritten:

```bash
cd /home/roniel_cuaresma/scripts/new-appv3
npm run build
mkdir -p "$HOME/.local/bin"
test ! -e "$HOME/.local/bin/newapp-v3" && install -m 755 dist/newapp.sh "$HOME/.local/bin/newapp-v3"
"$HOME/.local/bin/newapp-v3" --version
```

The standalone script includes all templates, presets, registry data and the source-derived TorqueChain backlog. It extracts temporary resources during invocation and removes them afterward. It needs Bash, Node, tar and base64; selected generated services need their own runtimes.

## TorqueChain

```bash
source /home/roniel_cuaresma/scripts/new-appv3/newapp.sh
newapp --list-presets
newapp --preset torquechain --name my-torquechain --output "$PWD/my-torquechain" --non-interactive
docker compose up -d db
npm run dev:all
```

In another terminal inside the generated project, run `npm run chain:deploy`, copy the deployment address to the API's local `CONTRACT_ADDRESS`, and restart the API. See the generated README for host/Compose alternatives and credentials that require user configuration.

Use `--no-install` to create source offline, then run `npm run setup` later. Use `--dry-run` for a preview without project writes. `--output` is the exact new target directory, not a parent to which the name is automatically appended.
