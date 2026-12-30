import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {home,readJSON} from '../core/util.mjs';

const resultFile=path.join(home,'docs/results/extended.json');
const results=fs.existsSync(resultFile)?readJSON(resultFile):[];
async function step(id,description,action,kind='Live local execution'){
  const record={testIdentifier:id,configurationIdentifier:'extended',description,expectedOutcome:'Assertions pass',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:kind};
  try{await action();record.executionStatus='PASS';record.actualOutcome='Assertions passed';}catch(error){record.executionStatus='FAIL';record.actualOutcome=error.message;record.failureReason=error.stack;process.exitCode=1;}
  const index=results.findIndex(previous=>previous.testIdentifier===id);if(index<0)results.push(record);else results[index]=record;fs.writeFileSync(resultFile,JSON.stringify(results,null,2)+'\n');console.log(id,record.executionStatus);
}
function execute(command,args,cwd,environment={}){const result=spawnSync(command,args,{cwd,encoding:'utf8',timeout:120000,env:{...process.env,...environment},maxBuffer:4*1024*1024});assert.equal(result.status,0,result.stdout+'\n'+result.stderr);return result.stdout;}
async function wait(url){for(let attempt=0;attempt<100;attempt++){try{const response=await fetch(url,{signal:AbortSignal.timeout(1000)});if(response.ok)return response;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}throw Error('Service unavailable: '+url);}
await step('V3-019','Express and independent FastAPI run simultaneously',async()=>{
  const root=path.join(home,'.work/runtime/MULTI-API');const children=[];
  try{
    children.push(spawn('node',['index.js'],{cwd:path.join(root,'server'),env:{...process.env,PORT:'30500',HOST:'127.0.0.1'},stdio:'ignore',detached:true}));
    children.push(spawn('.venv/bin/python',['-m','uvicorn','main:app','--host','127.0.0.1','--port','30801'],{cwd:path.join(root,'python-api'),stdio:'ignore',detached:true}));
    for(const port of [30500,30801])assert.equal((await(await wait(`http://127.0.0.1:${port}/health`)).json()).status,'ok');
  }finally{for(const child of children)try{process.kill(-child.pid,'SIGTERM');}catch{}await new Promise(resolve=>setTimeout(resolve,500));}
});
await step('SEED-01','MongoDB and pg seeds are idempotent on dedicated development fixtures',()=>{
  const cases=[['.work/torquechain/server','mongodb://127.0.0.1:29117/newapp_seed_test'],['.work/runtime/PRESET-pern/server','postgresql://postgres:newapp_test_only@127.0.0.1:29432/newapp_test']];
  for(const [directory,url] of cases)for(let attempt=0;attempt<2;attempt++)assert.match(execute('npm',['run','db:seed'],path.join(home,directory),{DATABASE_URL:url}),/Idempotent synthetic/);
});
await step('V3-036','Generated multi-service CI has selected jobs and real dedicated database wiring',()=>{
  const workflow=readJSON(path.join(home,'reference-projects/torquechain/.github/workflows/ci.yml'));
  for(const name of ['front','back','ai','chain','compose','security'])assert.ok(workflow.jobs[name]);
  assert.match(workflow.jobs.back.env.TEST_DATABASE_URL,/_test$/);
  assert.ok(workflow.jobs.back.services.database);
},'Local structural validation; not hosted GitHub Actions execution');
await step('V3-037','Clean reference README commands match generated scripts and source contains no local secrets',()=>{
  const root=path.join(home,'reference-projects/torquechain');const config=readJSON(path.join(root,'newapp.config.json'));const manifest=readJSON(path.join(root,'package.json'));const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
  for(const command of [...readme.matchAll(/npm run ([\w:-]+)/g)].map(match=>match[1]))assert.ok(manifest.scripts[command],command);
  for(const service of config.services){assert.ok(readme.includes(service.directory));assert.ok(!fs.existsSync(path.join(root,service.directory,'.env')));assert.ok(!fs.existsSync(path.join(root,service.directory,'node_modules')));}
},'Generated source and documentation validation');
await step('V3-041','Second TorqueChain workspace completed clean setup and all component checks',()=>{
  for(const task of ['setup','check'])assert.equal(readJSON(path.join(home,`docs/results/runtime-records/RUNTIME-PRESET-torquechain-${task}.json`)).executionStatus,'PASS');
  assert.ok(!fs.lstatSync(path.join(home,'.work/runtime/PRESET-torquechain/ai-service/.venv')).isSymbolicLink());
},'Completed real dependency setup in a second independent venv; execution records checked');
