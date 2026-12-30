import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {home} from '../core/util.mjs';
const root=path.join(home,'.work/torquechain');
const objects=new Map();let publicBucket=false;
const server=http.createServer(async(request,response)=>{
  assert.equal(request.headers.authorization,'Bearer isolated-fixture-service-key');
  if(request.url.startsWith('/storage/v1/bucket/')){response.setHeader('Content-Type','application/json');response.end(JSON.stringify({id:'private-fixture',name:'private-fixture',public:publicBucket}));return;}
  const key=request.url.split('/').at(-1);
  if(request.method==='POST'){const chunks=[];for await(const chunk of request)chunks.push(chunk);if(objects.has(key)){response.writeHead(409).end('{}');return;}objects.set(key,Buffer.concat(chunks));response.setHeader('Content-Type','application/json');response.end(JSON.stringify({Key:key}));}
  else if(request.method==='GET' && objects.has(key)){response.setHeader('Content-Type','text/plain');response.end(objects.get(key));}
  else response.writeHead(404).end('{}');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const results=[];
try{
  process.env.STORAGE_PROVIDER='supabase';process.env.SUPABASE_URL=`http://127.0.0.1:${server.address().port}`;process.env.SUPABASE_SERVICE_ROLE_KEY='isolated-fixture-service-key';process.env.SUPABASE_BUCKET='private-fixture';
  const {storageProvider}=await import(pathToFileURL(path.join(root,'server/dist/services/storage.js')).href);
  const provider=storageProvider();const key=randomUUID();assert.equal(await provider.status(),'CONFIGURED');await provider.put(key,Buffer.from('private synthetic bytes'),'text/plain');assert.equal((await provider.get(key)).toString(),'private synthetic bytes');
  await assert.rejects(provider.put('../../outside',Buffer.from('bad'),'text/plain'));
  publicBucket=true;assert.equal(await provider.status(),'FAILED_PUBLIC_BUCKET');await assert.rejects(provider.put(randomUUID(),Buffer.from('blocked'),'text/plain'));
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;assert.throws(storageProvider,/UNCONFIGURED/);
  results.push({testIdentifier:'V3-018',configurationIdentifier:'torquechain',description:'Supabase SDK storage adapter against private isolated HTTP provider fixture',expectedOutcome:'Upload/download, path validation, public bucket rejection, unconfigured state',actualOutcome:'All assertions passed',executionStatus:'PASS',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:'External provider replaced by explicitly isolated HTTP test double; actual Supabase SDK used'});
}catch(error){results.push({testIdentifier:'V3-018',configurationIdentifier:'torquechain',description:'Supabase SDK fixture',expectedOutcome:'All assertions pass',actualOutcome:error.message,executionStatus:'FAIL',dependencyVersions:{node:process.version},failureReason:error.stack,mockedVersusLive:'Isolated HTTP provider test double'});process.exitCode=1;}
finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));fs.writeFileSync(path.join(home,'docs/results/storage-adapter.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));}
