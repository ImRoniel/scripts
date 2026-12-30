import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {home,readJSON} from '../core/util.mjs';
import {preset,normalize,validate} from '../core/config.mjs';
import {generate} from '../core/generate.mjs';

const destination=path.join(home,'reference-projects/torquechain');
if(fs.existsSync(destination))throw Error('Reference already exists. Existing projects are never overwritten.');
const staging=path.join(home,'.work/reference-'+randomUUID());
const config=validate(normalize({...preset('torquechain'),project:{...preset('torquechain').project,name:'torquechain'}}));
await generate(config,staging);
const source=path.join(home,'.work/torquechain');
for(const directory of ['',...config.services.filter(service=>service.runtime==='node').map(service=>service.directory)]){
  const filename=path.join(source,directory,'package-lock.json');if(!fs.existsSync(filename))continue;
  const lock=readJSON(filename);const manifest=readJSON(path.join(staging,directory,'package.json'));
  for(const field of ['dependencies','devDependencies'])assert.deepEqual(lock.packages[''][field]||{},manifest[field]||{},`Lockfile mismatch: ${directory||'root'} ${field}`);
  lock.name=manifest.name;lock.packages[''].name=manifest.name;
  fs.writeFileSync(path.join(staging,directory,'package-lock.json'),JSON.stringify(lock,null,2)+'\n');
}
const frozen=spawnSync(path.join(source,'ai-service/.venv/bin/python'),['-m','pip','freeze'],{encoding:'utf8'});
if(frozen.status===0)fs.writeFileSync(path.join(staging,'ai-service/requirements.observed.txt'),frozen.stdout);
fs.mkdirSync(path.dirname(destination),{recursive:true});fs.renameSync(staging,destination);
console.log(`Clean reference created: ${destination}`);
