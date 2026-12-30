import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {home,readJSON} from '../core/util.mjs';

const destination=path.join(home,'.work/distribution-'+randomUUID());
const result={testIdentifier:'DIST-02',configurationIdentifier:'generator',description:'Reproducible clean source archive and extracted TorqueChain generation',expectedOutcome:'Byte-identical archives; no dependencies, local secrets or private master; extracted CLI generates complete source',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:'Real archive creation, extraction and CLI generation; no dependency installation or publishing'};
const run=(command,args,cwd=home)=>{const value=spawnSync(command,args,{cwd,encoding:'utf8',timeout:120000,maxBuffer:20*1024*1024});assert.equal(value.status,0,value.stderr);return value.stdout;};
try{
  run('node',['scripts/package-source.mjs']);
  const archive=path.join(home,'dist/newapp-v3-source.tar.gz');
  const hash=()=>createHash('sha256').update(fs.readFileSync(archive)).digest('hex');const first=hash();
  run('node',['scripts/package-source.mjs']);assert.equal(hash(),first);
  const entries=run('tar',['-tzf',archive]).split('\n');
  assert.ok(entries.includes('baseline/newapp-v2.sh'));
  assert.ok(entries.includes('reference-projects/torquechain/newapp.config.json'));
  for(const entry of entries)assert.doesNotMatch(entry,/(^|\/)(node_modules|\.venv|\.work|\.env)(\/|$)|TorqueChain-Master\.docx|master-extracted\.txt/);
  fs.mkdirSync(destination,{recursive:true});run('tar',['-xzf',archive,'-C',destination]);
  assert.equal(run('bash',['newapp.sh','--version'],destination).trim(),'3.0.0-alpha.1');
  const output=path.join(destination,'generated-fixture');
  run('bash',['newapp.sh','--preset','torquechain','--name','packaged-torquechain','--output',output,'--no-install','--non-interactive'],destination);
  assert.equal(readJSON(path.join(output,'docs/project-management/issues.json')).length,60);
  for(const service of ['client','server','ai-service','blockchain'])assert.ok(fs.existsSync(path.join(output,service)));
  run('sha256sum',['-c','SHA256SUMS'],path.join(home,'dist'));
  result.executionStatus='PASS';result.actualOutcome='Two source builds are byte-identical; exclusions, checksums, extracted CLI and TorqueChain resources pass';
}catch(error){result.executionStatus='FAIL';result.actualOutcome=error.message;result.failureReason=error.stack;process.exitCode=1;}
finally{fs.rmSync(destination,{recursive:true,force:true});fs.writeFileSync(path.join(home,'docs/results/distribution.json'),JSON.stringify([result],null,2)+'\n');console.log(result.executionStatus,result.description);}
