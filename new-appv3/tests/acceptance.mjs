import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {home} from '../core/util.mjs';

const root=path.resolve(process.argv[2] || path.join(home,'.work/torquechain'));
if(!root.startsWith(path.join(home,'.work')+path.sep))throw Error('Acceptance tests require a generator-owned .work project');
const results=[];const children=[];const logfiles=[];
const resultFile=path.join(home,'docs/results/torquechain-acceptance.json');fs.mkdirSync(path.dirname(resultFile),{recursive:true});
const apiPort=29500;const aiPort=29800;const chainPort=29545;const api=`http://127.0.0.1:${apiPort}`;
const token=randomBytes(32).toString('hex');
const database='mongodb://127.0.0.1:29117/newapp_acceptance_test';
const sessionSecret=randomBytes(48).toString('hex');
async function step(id,description,action,mocked=false){
  const record={testIdentifier:id,configurationIdentifier:'torquechain',description,expectedOutcome:'Assertion passes against the generated project',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:mocked?'Isolated test double':'Live local integration'};
  try{await action();record.executionStatus='PASS';record.actualOutcome='Assertions passed';}
  catch(error){record.executionStatus='FAIL';record.actualOutcome=error.message;record.failureReason=error.stack;throw error;}
  finally{results.push(record);fs.writeFileSync(resultFile,JSON.stringify(results,null,2)+'\n');console.log(`${id} ${record.executionStatus}: ${description}`);}
}
function start(name,command,args,directory,environment={}){
  const log=fs.openSync(path.join(root,`${name}.acceptance.log`),'w');logfiles.push(log);
  const child=spawn(command,args,{cwd:path.join(root,directory),env:{...process.env,...environment},stdio:['ignore',log,log],detached:true});children.push(child);return child;
}
async function wait(url,headers={}){for(let attempt=0;attempt<150;attempt++){try{const response=await fetch(url,{headers,signal:AbortSignal.timeout(1000)});if(response.ok)return response;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}throw Error(`Service did not become ready: ${url}`);}
const shell=(command,args,directory=root)=>{const result=spawnSync(command,args,{cwd:directory,encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024});if(result.status!==0)throw Error(`${command} ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);return result.stdout;};
function actor(){let cookie='';let csrf='';return {async request(route,options={}){const headers={...options.headers,...(cookie?{Cookie:cookie}:{}),...(csrf?{'X-CSRF-Token':csrf}:{})};const response=await fetch(api+'/api/v1'+route,{...options,headers});const updated=response.headers.getSetCookie();if(updated.length)cookie=updated.map(value=>value.split(';')[0]).join('; ');return response;},async init(){const response=await this.request('/auth/csrf');csrf=(await response.json()).token;},async register(label){await this.init();const response=await this.request('/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:`${label}-${randomUUID()}@example.test`,password:'Controlled-test-password-123',fullName:label})});assert.equal(response.status,201);const user=await response.json();csrf=user.csrf;return user;}};}
const owner=actor();const other=actor();let resource;let document;let chain;let ai;
try{
  await step('TC-A01','Frontend TypeScript and production build',()=>shell('npm',['run','build'],path.join(root,'client')));
  await step('TC-A02','Express TypeScript build',()=>shell('npm',['run','build'],path.join(root,'server')));
  await step('TC-A03','Python environment and model inference tests',()=>shell('.venv/bin/python',['-m','pytest','-q'],path.join(root,'ai-service')));
  await step('TC-A04','Hardhat compilation',()=>shell('npm',['run','compile'],path.join(root,'blockchain')));
  await step('TC-A05','Local chain starts and registry deploys',async()=>{
    chain=start('chain','npm',['exec','--','hardhat','node','--hostname','127.0.0.1','--port',String(chainPort)],'blockchain');
    for(let attempt=0;attempt<150;attempt++){try{const response=await fetch(`http://127.0.0.1:${chainPort}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})});if(response.ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
    const result=spawnSync('node',['scripts/deploy.mjs'],{cwd:path.join(root,'blockchain'),env:{...process.env,CHAIN_RPC_URL:`http://127.0.0.1:${chainPort}`},encoding:'utf8',timeout:30000});assert.equal(result.status,0,result.stderr);
  });
  const deployment=JSON.parse(fs.readFileSync(path.join(root,'blockchain/deployments/31337.json'),'utf8'));
  await step('TC-A06','Independent AI and main API start with live MongoDB',async()=>{
    ai=start('ai','.venv/bin/python',['-m','uvicorn','app.main:app','--host','127.0.0.1','--port',String(aiPort)],'ai-service',{AI_INTERNAL_TOKEN:token});
    start('api','node',['dist/index.js'],'server',{PORT:String(apiPort),DATABASE_URL:database,SESSION_SECRET:sessionSecret,AI_URL:`http://127.0.0.1:${aiPort}`,AI_INTERNAL_TOKEN:token,CHAIN_RPC_URL:`http://127.0.0.1:${chainPort}`,CONTRACT_ADDRESS:deployment.address,CHAIN_ID:'31337',LOCAL_CHAIN_SIGNER:'true',STORAGE_PROVIDER:'local',PRIVATE_STORAGE_PATH:path.join(root,'.acceptance-private')});
    await wait(`http://127.0.0.1:${aiPort}/health`);const response=await wait(api+'/ready');assert.equal((await response.json()).database,'connected');
  });
  await step('TC-A07','Legacy and versioned health and unknown route',async()=>{assert.equal((await fetch(api+'/api/health')).status,200);assert.equal((await fetch(api+'/api/v1/health')).status,200);assert.equal((await fetch(api+'/missing')).status,404);});
  await step('TC-A08','Registration, session identity and CSRF enforcement',async()=>{
    const user=await owner.register('Owner');assert.equal(user.role,'OWNER');assert.equal((await owner.request('/auth/me')).status,200);
    assert.equal((await fetch(api+'/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);
    await other.register('Other');
  });
  await step('TC-A09','Backend ownership denies unauthorized resource and admin access',async()=>{
    const response=await owner.request('/resources',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Synthetic vehicle resource'})});assert.equal(response.status,201);resource=await response.json();
    assert.equal((await other.request('/resources/'+resource.id)).status,403);assert.equal((await owner.request('/admin/users')).status,403);
  });
  await step('TC-A10','Synthetic document upload and SHA-256 metadata',async()=>{
    const form=new FormData();form.append('file',new Blob(['synthetic supporting document'],{type:'text/plain'}),'supporting.txt');
    const response=await owner.request('/resources/'+resource.id+'/documents',{method:'POST',body:form});assert.equal(response.status,201);document=await response.json();assert.match(document.sha256Hash,/^[a-f0-9]{64}$/);
    assert.equal((await other.request('/documents/'+document.id+'/download')).status,403);
    assert.equal(await (await owner.request('/documents/'+document.id+'/download')).text(),'synthetic supporting document');
  });
  await step('TC-A11','Unregistered document state',async()=>{assert.equal((await(await owner.request('/documents/'+document.id+'/verify',{method:'POST'})).json()).status,'UNREGISTERED');});
  await step('TC-A12','On-chain registration and retry-safe repeat',async()=>{
    for(let attempt=0;attempt<2;attempt++){const response=await owner.request('/documents/'+document.id+'/register',{method:'POST'});assert.equal((await response.json()).status,'VERIFIED');}
  });
  await step('TC-A13','Original matches registered fingerprint',async()=>{assert.equal((await(await owner.request('/documents/'+document.id+'/verify',{method:'POST'})).json()).status,'VERIFIED');});
  await step('TC-A14','Modified copy produces mismatch',async()=>{const form=new FormData();form.append('file',new Blob(['changed supporting document'],{type:'text/plain'}),'changed.txt');assert.equal((await(await owner.request('/documents/'+document.id+'/verify',{method:'POST',body:form})).json()).status,'MISMATCH');});
  await step('TC-A15','Synthetic dyno validation and inference contract',async()=>{
    const csv=fs.readFileSync(path.join(root,'datasets/sample/dyno_measurements.csv'),'utf8').trim().split('\n');const keys=csv.shift().split(',');const measurements=csv.map(line=>Object.fromEntries(line.split(',').map((value,index)=>[keys[index],index<2?value:Number(value)])));const payload={data_source:'SIMULATED',measurements};
    const validation=await fetch(`http://127.0.0.1:${aiPort}/internal/validate`,{method:'POST',headers:{'Content-Type':'application/json','X-Internal-Token':token},body:JSON.stringify(payload)});assert.equal((await validation.json()).status,'VALID');
    const response=await owner.request('/analysis',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await response.json();assert.equal(result.status,'AVAILABLE');assert.equal(result.result.scores.length,measurements.length);assert.equal(result.result.production_validated,false);
  });
  await step('TC-A16','Authenticated PDF report infrastructure',async()=>{const response=await owner.request('/reports/example');assert.equal(response.status,200);assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,5).toString(),'%PDF-');});
  await step('TC-A17','Blockchain outage is unavailable, not mismatch',async()=>{process.kill(-chain.pid,'SIGTERM');await new Promise(resolve=>setTimeout(resolve,500));assert.equal((await(await owner.request('/documents/'+document.id+'/verify',{method:'POST'})).json()).status,'UNAVAILABLE');});
  await step('TC-A18','AI outage preserves API health and reports unavailability',async()=>{process.kill(-ai.pid,'SIGTERM');await new Promise(resolve=>setTimeout(resolve,500));const response=await owner.request('/analysis',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(response.status,503);assert.equal((await response.json()).status,'UNAVAILABLE');assert.equal((await fetch(api+'/health')).status,200);});
  await step('TC-A19','Logout invalidates server session',async()=>{assert.equal((await owner.request('/auth/logout',{method:'POST'})).status,204);assert.equal((await owner.request('/auth/me')).status,401);});
  await step('TC-A20','Docker Compose configuration validates',()=>shell('docker',['compose','config','--quiet']));
  await step('TC-A21','No private keys or real credentials in example files',()=>{const example=fs.readFileSync(path.join(root,'server/.env.example'),'utf8');assert.match(example,/SESSION_SECRET=\n/);assert.match(example,/CHAIN_PRIVATE_KEY=\n/);assert.match(example,/SUPABASE_SERVICE_ROLE_KEY=\n/);});
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{
  for(const child of children)try{process.kill(-child.pid,'SIGTERM');}catch{}
  await new Promise(resolve=>setTimeout(resolve,800));
  for(const child of children)try{process.kill(-child.pid,'SIGKILL');}catch{}
  for(const log of logfiles)fs.closeSync(log);
  try{const {MongoClient}=await import(pathToFileURL(path.join(root,'server/node_modules/mongodb/lib/index.js')).href);const client=new MongoClient(database);await client.connect();assert.ok(database.endsWith('newapp_acceptance_test'));await client.db('newapp_acceptance_test').dropDatabase();await client.close();}catch(error){console.error('Acceptance cleanup:',error.message);}
  fs.rmSync(path.join(root,'.acceptance-private'),{recursive:true,force:true});
}
