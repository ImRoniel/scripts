import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {home} from '../core/util.mjs';

const tar=execFileSync('tar',['--sort=name','--mtime=@0','--owner=0','--group=0','--numeric-owner','--exclude=templates/torquechain/project-management/master-extracted.txt','-cf','-','newapp.sh','core','generators','templates','presets','registry'],{cwd:home,maxBuffer:20*1024*1024});
const payload=gzipSync(tar,{level:9}).toString('base64');
const artifact=`#!/usr/bin/env bash
NEWAPP_V3_BUNDLE_SOURCE="$(cd -- "$(dirname -- "${'${BASH_SOURCE[0]}'}")" && pwd -P)/$(basename -- "${'${BASH_SOURCE[0]}'}")"
newapp() {
  local newapp_status newapp_destination newapp_output_fd
  command -v node >/dev/null 2>&1 || { printf 'NEWAPP requires Node.js 22.18+ or 24+.\\n' >&2; return 127; }
  exec {newapp_output_fd}>&1
  if newapp_destination="$(
    newapp_temp=$(mktemp -d "${'${TMPDIR:-/tmp}'}/newapp-v3.XXXXXXXX") || exit 1
    trap 'rm -rf -- "$newapp_temp"' EXIT
    trap 'exit 130' INT
    trap 'exit 143' TERM
    set -o pipefail
    sed '1,/^__NEWAPP_PAYLOAD__$/d' "$NEWAPP_V3_BUNDLE_SOURCE" | base64 --decode | tar -xz -C "$newapp_temp" || exit 1
    node "$newapp_temp/core/cli.mjs" "$@" 3>&1 1>&"$newapp_output_fd"
  )"; then newapp_status=0; else newapp_status=$?; fi
  exec {newapp_output_fd}>&-
  if ((newapp_status == 0)) && [[ -n $newapp_destination && -d $newapp_destination ]]; then cd -- "$newapp_destination" || return 1; fi
  return "$newapp_status"
}
if [[ ${'${BASH_SOURCE[0]}'} == "$0" ]]; then newapp "$@"; exit $?; fi
return 0
__NEWAPP_PAYLOAD__
${payload.match(/.{1,76}/g).join('\n')}
`;
fs.mkdirSync(path.join(home,'dist'),{recursive:true});
fs.writeFileSync(path.join(home,'dist/newapp.sh'),artifact,{mode:0o755});
fs.writeFileSync(path.join(home,'dist/SHA256SUMS'),createHash('sha256').update(artifact).digest('hex')+'  newapp.sh\n');
console.log(`Built standalone artifact (${Buffer.byteLength(artifact)} bytes).`);
