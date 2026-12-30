import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {home} from '../core/util.mjs';

const fixture=path.join(home,'.work/torquechain');
const destination=path.join(home,'docs/results/verification.json');
const results=fs.existsSync(destination)?JSON.parse(fs.readFileSync(destination,'utf8')):[];
const selected=process.argv[2];
function check(id,description,command,args,cwd=home,environment={},kind='Live local execution'){
  if(selected && !id.includes(selected))return;
  const logfile=path.join(home,'.work',id+'.log');const descriptor=fs.openSync(logfile,'w');
  const result=spawnSync(command,args,{cwd,env:{...process.env,...environment},stdio:['ignore',descriptor,descriptor],timeout:240000});fs.closeSync(descriptor);
  const missing=result.error?.code==='ENOENT';
  const record={testIdentifier:id,configurationIdentifier:id.startsWith('SHELL')||id.startsWith('DIST')?'generator':'torquechain',description,expectedOutcome:'Exit status 0',actualOutcome:`Exit ${result.status}${result.signal?' '+result.signal:''}`,executionStatus:result.status===0?'PASS':missing?'BLOCKED':'FAIL',dependencyVersions:{node:process.version},failureReason:result.status===0?null:result.error?.message||fs.readFileSync(logfile,'utf8').slice(-4000),mockedVersusLive:kind,logfile:path.relative(home,logfile)};
  const index=results.findIndex(previous=>previous.testIdentifier===id);if(index<0)results.push(record);else results[index]=record;fs.writeFileSync(destination,JSON.stringify(results,null,2)+'\n');console.log(record.executionStatus,id);
}
check('SHELL-01','Bash syntax of modular and standalone launchers','bash',['-c','for script in newapp.sh core/*.sh dist/newapp.sh; do bash -n "$script" || exit; done']);
check('SHELL-02','ShellCheck diagnostics','shellcheck',['newapp.sh','core/cli.sh','core/installer.sh']);
check('DIST-01','Reproducible standalone archive','bash',['-c','node scripts/build-release.mjs && first=$(sha256sum dist/newapp.sh) && node scripts/build-release.mjs && [[ "$first" == "$(sha256sum dist/newapp.sh)" ]]']);
check('BROWSER-01','Chromium dashboard chart and responsive layout','node',['node_modules/@playwright/test/cli.js','test','--reporter=json'],fixture,{CI:'true'});
check('AI-TRAIN','Reproducible synthetic training','./.venv/bin/python',['-m','training.train'],path.join(fixture,'ai-service'));
check('AI-EVALUATE','Grouped held-out synthetic evaluation','./.venv/bin/python',['-m','evaluation.evaluate'],path.join(fixture,'ai-service'));
check('CHAIN-01','Compilation and live local registrar tests','npm',['test'],path.join(fixture,'blockchain'));
check('DB-MONGO','Live dedicated MongoDB integration tests','npm',['test'],path.join(fixture,'server'),{TEST_DATABASE_URL:'mongodb://127.0.0.1:29117/newapp_live_test'});
check('DB-POSTGRES','Live dedicated pg integration tests','npm',['test'],path.join(home,'.work/runtime/PRESET-pern/server'),{TEST_DATABASE_URL:'postgresql://postgres:newapp_test_only@127.0.0.1:29432/newapp_test'});
check('DB-PYMONGO','Live PyMongo integration tests','./.venv/bin/python',['-m','pytest','-q'],path.join(home,'.work/runtime/V2-017/server'),{TEST_DATABASE_URL:'mongodb://127.0.0.1:29117/newapp_live_test'});
check('DB-PSYCOPG','Live Psycopg integration tests','./.venv/bin/python',['-m','pytest','-q'],path.join(home,'.work/runtime/V2-018/server'),{TEST_DATABASE_URL:'postgresql://postgres:newapp_test_only@127.0.0.1:29432/newapp_test'});
process.exitCode=results.some(record=>record.executionStatus==='FAIL')?1:0;
