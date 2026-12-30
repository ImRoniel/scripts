import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {home} from '../core/util.mjs';
const root=path.join(home,'.work/torquechain');const ports=[5173,5000,8000,8545];
async function occupied(port){return await new Promise(resolve=>{const server=net.createServer();server.once('error',()=>resolve(true));server.listen(port,'127.0.0.1',()=>server.close(()=>resolve(false)));});}
for(const port of ports)if(await occupied(port))throw Error(`Shutdown fixture requires free port ${port}`);
const logfile=fs.openSync(path.join(root,'shutdown-test.log'),'w');
const child=spawn('node',['scripts/tasks.mjs','dev:all'],{cwd:root,env:{...process.env,DATABASE_URL:'mongodb://127.0.0.1:29117/newapp_shutdown_test'},stdio:['ignore',logfile,logfile],detached:true});
const result={testIdentifier:'V3-050',configurationIdentifier:'torquechain',description:'Root dev:all starts and shuts down all four real service process groups',expectedOutcome:'All ports become live, then all become free after SIGINT',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:'Live host processes and local MongoDB'};
try{
  let ready=false;for(let attempt=0;attempt<150;attempt++){if((await Promise.all(ports.map(occupied))).every(Boolean)){ready=true;break;}await new Promise(resolve=>setTimeout(resolve,100));}
  assert.ok(ready,'All services must start');process.kill(child.pid,'SIGINT');
  let stopped=false;for(let attempt=0;attempt<100;attempt++){if((await Promise.all(ports.map(occupied))).every(value=>!value)){stopped=true;break;}await new Promise(resolve=>setTimeout(resolve,100));}
  assert.ok(stopped,'No service ports may remain occupied');result.executionStatus='PASS';result.actualOutcome='All four ports opened and closed after root interruption';
}catch(error){result.executionStatus='FAIL';result.actualOutcome=error.message;result.failureReason=error.stack;process.exitCode=1;}
finally{try{process.kill(child.pid,'SIGTERM');}catch{}await new Promise(resolve=>setTimeout(resolve,500));fs.closeSync(logfile);fs.writeFileSync(path.join(home,'docs/results/shutdown.json'),JSON.stringify([result],null,2)+'\n');console.log(JSON.stringify(result,null,2));}
