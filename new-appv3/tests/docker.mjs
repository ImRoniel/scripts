import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {home} from '../core/util.mjs';
import {preset,normalize,validate} from '../core/config.mjs';
import {generate} from '../core/generate.mjs';

const root=path.join(home,'.work','docker-'+randomUUID());
const project='newapp-v3-test-'+randomUUID().slice(0,8);
const config=validate(normalize({...preset('torquechain'),project:{...preset('torquechain').project,name:'docker-fixture'}}));
const records=[];const resultFile=path.join(home,'docs/results/docker.json');
function command(args,timeout=180000){const result=spawnSync('docker',['compose','-p',project,...args],{cwd:root,encoding:'utf8',timeout,maxBuffer:12*1024*1024});fs.appendFileSync(path.join(root,'docker-test.log'),result.stdout||'');fs.appendFileSync(path.join(root,'docker-test.log'),result.stderr||'');if(result.status!==0)throw Error((result.stdout||'').slice(-1500)+(result.stderr||'').slice(-3500)+(result.error?.message||''));return result.stdout;}
async function step(id,description,action){const record={testIdentifier:id,configurationIdentifier:'torquechain-docker',description,expectedOutcome:'Real isolated containers build, become healthy and communicate',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version,images:['node:24-slim','python:3.13-slim','mongo:8']},failureReason:null,mockedVersusLive:'Live Docker containers, isolated named project and disposable test volumes'};try{await action();record.executionStatus='PASS';record.actualOutcome='Assertions passed';}catch(error){record.executionStatus='FAIL';record.actualOutcome=error.message;record.failureReason=error.stack;throw error;}finally{records.push(record);fs.writeFileSync(resultFile,JSON.stringify(records,null,2)+'\n');console.log(id,record.executionStatus);}}
try{
  await generate(config,root);
  for(const service of config.services.filter(service=>service.runtime==='node')){const lock=path.join(home,'.work/torquechain',service.directory,'package-lock.json');if(fs.existsSync(lock))fs.copyFileSync(lock,path.join(root,service.directory,'package-lock.json'));}
  assert.equal(spawnSync(process.execPath,['scripts/setup.mjs','--env-only'],{cwd:root}).status,0);
  const compose=JSON.parse(fs.readFileSync(path.join(root,'docker-compose.yml'),'utf8'));
  compose.services.api.ports=['127.0.0.1:31500:5000'];compose.services.chain.ports=['127.0.0.1:31545:8545'];compose.services.db.ports=['127.0.0.1:31717:27017'];
  fs.writeFileSync(path.join(root,'docker-compose.yml'),JSON.stringify(compose,null,2)+'\n');
  await step('DOCKER-01','Validate selected multi-service Compose',()=>command(['config','--quiet']));
  await step('DOCKER-02','Build generated API, AI and chain images',()=>command(['build','--build-arg','NODE_OPTIONS=--dns-result-order=ipv4first --no-network-family-autoselection'],900000));
  await step('DOCKER-03','Start and wait for actual container health',()=>command(['up','-d','--wait','--wait-timeout','180'],240000));
  await step('DOCKER-04','API reaches MongoDB, AI and chain by service DNS',()=>{
    const script="const assert=require('node:assert/strict');(async()=>{assert.equal((await (await fetch('http://127.0.0.1:5000/ready')).json()).database,'connected');assert.equal((await (await fetch(process.env.AI_URL+'/health')).json()).status,'ok');const response=await fetch(process.env.CHAIN_RPC_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})});assert.equal((await response.json()).result,'0x7a69');console.log('Container communication passed');})().catch(error=>{console.error(error);process.exitCode=1;});";
    assert.match(command(['exec','-T','api','node','-e',script]),/Container communication passed/);
  });
}catch(error){console.error(error.message);process.exitCode=1;}
finally{
  if(fs.existsSync(path.join(root,'docker-compose.yml')))try{command(['down','--volumes','--remove-orphans'],120000);}catch(error){console.error('Isolated Compose cleanup failed:',error.message);process.exitCode=1;}
  console.log('Docker fixture evidence:',root);
}
