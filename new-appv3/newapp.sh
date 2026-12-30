#!/usr/bin/env bash

NEWAPP_V3_HOME="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"

newapp() {
  local newapp_status newapp_destination newapp_output_fd
  command -v node >/dev/null 2>&1 || { printf 'NEWAPP requires Node.js 22.18+ or 24+.\n' >&2; return 127; }
  exec {newapp_output_fd}>&1
  if newapp_destination="$(
    source "$NEWAPP_V3_HOME/core/cli.sh"
    newapp_cli "$@" 3>&1 1>&"$newapp_output_fd"
  )"; then newapp_status=0; else newapp_status=$?; fi
  exec {newapp_output_fd}>&-
  if ((newapp_status == 0)) && [[ -n $newapp_destination && -d $newapp_destination ]]; then
    cd -- "$newapp_destination" || return 1
  fi
  return "$newapp_status"
}

if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
  newapp "$@"
fi
