import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {randomBytes,randomUUID} from 'node:crypto';
import {home} from '../core/util.mjs';
const root=path.join(home,'.work/torquechain');const port=29600;const base=`http://127.0.0.1:${port}/api/v1`;const database='newapp_permissions_test';
const {MongoClient}=await import(pathToFileURL(path.join(root,'server/node_modules/mongodb/lib/index.js')).href);
const client=new MongoClient('mongodb://127.0.0.1:29117');await client.connect();
const logfile=fs.openSync(path.join(root,'permissions-test.log'),'w');
const server=spawn('node',['dist/index.js'],{cwd:path.join(root,'server'),env:{...process.env,PORT:String(port),DATABASE_URL:'mongodb://127.0.0.1:29117/'+database,SESSION_SECRET:randomBytes(48).toString('hex')},stdio:['ignore',logfile,logfile],detached:true});
const result={testIdentifier:'V3-014-016',configurationIdentifier:'torquechain',description:'Live persistent sessions, role boundaries, resource grants, expiry, revocation and public-role rejection',expectedOutcome:'Allowed requests succeed; forbidden requests fail',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:'Live Express and MongoDB; test roles assigned directly in isolated test database'};
async function account(role){let cookies='';let csrf='';let user;
  const request=async(route,method='GET',body)=>{const response=await fetch(base+route,{method,headers:{Cookie:cookies,'X-CSRF-Token':csrf,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});const updated=response.headers.getSetCookie();if(updated.length)cookies=updated.map(value=>value.split(';')[0]).join('; ');return response;};
  csrf=(await(await request('/auth/csrf')).json()).token;
  const response=await request('/auth/register','POST',{email:randomUUID()+'@example.test',password:'Safe-fixture-password-123',fullName:role});assert.equal(response.status,201);user=await response.json();csrf=user.csrf;
  await client.db(database).collection('users').updateOne({id:user.id},{$set:{role}});
  return {request,user};
}
try{
  let ready=false;for(let attempt=0;attempt<100;attempt++){try{if((await fetch(base+'/health')).ok){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,100));}assert.ok(ready);
  const owner=await account('OWNER');const tuner=await account('TUNER');const mechanic=await account('MECHANIC');const admin=await account('ADMIN');
  const resource=await(await owner.request('/resources','POST',{name:'Permission fixture'})).json();
  assert.equal((await admin.request('/admin/users')).status,200);assert.equal((await tuner.request('/admin/users')).status,403);
  assert.equal((await owner.request('/resources/'+resource.id+'/grants','POST',{userId:tuner.user.id,permissions:['read','upload','analyze']})).status,201);
  assert.equal((await tuner.request('/resources/'+resource.id)).status,200);
  assert.equal((await tuner.request('/resources/'+resource.id+'/grants','POST',{userId:mechanic.user.id,permissions:['read']})).status,403);
  assert.equal((await owner.request('/resources/'+resource.id+'/grants','POST',{userId:admin.user.id,permissions:['read']})).status,201);
  assert.equal((await admin.request('/resources/'+resource.id)).status,403);
  await owner.request('/resources/'+resource.id+'/grants/'+tuner.user.id,'DELETE');assert.equal((await tuner.request('/resources/'+resource.id)).status,403);
  await owner.request('/resources/'+resource.id+'/grants','POST',{userId:tuner.user.id,permissions:['read']});
  const documentId=randomUUID();await client.db(database).collection('documents').insertOne({id:documentId,resourceId:resource.id});
  assert.equal((await tuner.request('/documents/'+documentId+'/register','POST')).status,403);
  await owner.request('/resources/'+resource.id+'/grants','POST',{userId:mechanic.user.id,permissions:['read'],expiresAt:'2000-01-01T00:00:00.000Z'});assert.equal((await mechanic.request('/resources/'+resource.id)).status,403);
  assert.equal((await owner.request('/auth/register','POST',{email:'privilege@example.test',password:'Safe-fixture-password-123',fullName:'Denied',role:'ADMIN'})).status,422);
  result.executionStatus='PASS';result.actualOutcome='RBAC and grants enforced on the backend; revoked/expired/administrative access denied';
}catch(error){result.executionStatus='FAIL';result.failureReason=error.stack;result.actualOutcome=error.message;process.exitCode=1;}
finally{try{process.kill(-server.pid,'SIGTERM');}catch{}await new Promise(resolve=>setTimeout(resolve,500));fs.closeSync(logfile);await client.db(database).dropDatabase();await client.close();fs.writeFileSync(path.join(home,'docs/results/permissions.json'),JSON.stringify([result],null,2)+'\n');console.log(JSON.stringify(result,null,2));}
