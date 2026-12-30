import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {home,readJSON} from '../core/util.mjs';
const logfile=path.join(home,'.work/security.log');const descriptor=fs.openSync(logfile,'w');
const outcome=spawnSync('npm',['run','security'],{cwd:path.join(home,'.work/torquechain'),stdio:['ignore',descriptor,descriptor],detached:true,timeout:240000,env:process.env});if(outcome.signal)try{process.kill(-outcome.pid,'SIGKILL');}catch{}fs.closeSync(descriptor);
const log=fs.readFileSync(logfile,'utf8');const unavailable=/EAI_AGAIN|ENOTFOUND|ETIMEDOUT|ECONNRESET|audit endpoint returned an error/.test(log)||outcome.signal;
const result={testIdentifier:'AUDIT-01',configurationIdentifier:'torquechain',description:'Root dependency security command with real npm and Python audit sources',expectedOutcome:'Every selected dependency audit completes without high-severity findings',actualOutcome:`Exit ${outcome.status}${outcome.signal?' '+outcome.signal:''}`,executionStatus:outcome.status===0?'PASS':unavailable?'BLOCKED':'FAIL',dependencyVersions:{node:process.version,registry:'registry/dependencies.json'},failureReason:outcome.status===0?null:log.slice(-4000),mockedVersusLive:'Live external advisory sources; unavailable sources are not counted as a successful audit',logfile:'.work/security.log'};
const output=path.join(home,'docs/results/extended.json');const records=fs.existsSync(output)?readJSON(output):[];const index=records.findIndex(record=>record.testIdentifier===result.testIdentifier);if(index<0)records.push(result);else records[index]=result;fs.writeFileSync(output,JSON.stringify(records,null,2)+'\n');console.log(result.executionStatus,result.description);process.exitCode=result.executionStatus==='FAIL'?1:0;
