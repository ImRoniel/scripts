import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {home,readJSON} from '../core/util.mjs';
const root=path.join(home,'.work/runtime/PRISMA-TS/server');
const database='newapp_prisma_test';
const url=`postgresql://postgres:newapp_test_only@127.0.0.1:29432/${database}`;
const result={testIdentifier:'DB-PRISMA',configurationIdentifier:'PRISMA-TS',description:'Live Prisma 7 migration, generation, model seed idempotency and integration test',expectedOutcome:'Migration applies only to disposable test database; model persists one seed',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version,prisma:'7.10.1'},failureReason:null,mockedVersusLive:'Live local PostgreSQL and Prisma engine'};
const logfile=fs.openSync(path.join(home,'.work/prisma-live.log'),'w');
function run(command,args,options={}){const outcome=spawnSync(command,args,{cwd:root,env:{...process.env,DATABASE_URL:url,TEST_DATABASE_URL:url},stdio:['ignore',logfile,logfile],timeout:120000,...options});assert.equal(outcome.status,0,`${command} ${args.join(' ')} failed; inspect .work/prisma-live.log`);}
try{
  run('docker',['exec','newapp-v3-postgres-test','psql','-U','postgres','-d','postgres','-c',`CREATE DATABASE ${database}`]);
  run('npm',['exec','--','prisma','migrate','dev','--name','synthetic_fixture']);
  for(const command of ['db:generate','db:validate','db:seed','db:seed'])run('npm',['run',command]);
  run('npm',['test']);
  const count=spawnSync('docker',['exec','newapp-v3-postgres-test','psql','-U','postgres','-d',database,'-tAc','SELECT COUNT(*) FROM "Note"'],{encoding:'utf8'});
  assert.equal(count.status,0,count.stderr);assert.equal(count.stdout.trim(),'1');
  result.executionStatus='PASS';result.actualOutcome='Real migration, generated client, validation, live ping and two idempotent seed runs passed';
}catch(error){result.executionStatus='FAIL';result.actualOutcome=error.message;result.failureReason=error.stack;process.exitCode=1;}
finally{
  spawnSync('docker',['exec','newapp-v3-postgres-test','psql','-U','postgres','-d','postgres','-c',`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`],{stdio:'ignore'});
  fs.closeSync(logfile);const output=path.join(home,'docs/results/extended.json');const records=fs.existsSync(output)?readJSON(output):[];const index=records.findIndex(record=>record.testIdentifier===result.testIdentifier);if(index<0)records.push(result);else records[index]=result;fs.writeFileSync(output,JSON.stringify(records,null,2)+'\n');console.log(result.executionStatus,result.description);
}
