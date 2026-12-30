import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tasks=JSON.parse(fs.readFileSync(path.join(root,'scripts/tasks.json'),'utf8'));
const name=process.argv[2];
if(!Object.hasOwn(tasks,name))throw Error(`Unknown project task: ${name}`);
const task=tasks[name];
const children=new Set();let stopping=false;let failure=0;
function stop(signal='SIGTERM'){
  if(stopping)return;stopping=true;
  for(const child of children)try{process.kill(-child.pid,signal);}catch{}
  const timer=setTimeout(()=>{for(const child of children)try{process.kill(-child.pid,'SIGKILL');}catch{}},5000);timer.unref();
}
process.on('SIGINT',()=>{failure=130;stop('SIGINT');});process.on('SIGTERM',()=>{failure=143;stop();});
async function execute(step){
  if(stopping)return;
  await new Promise((resolve,reject)=>{
    const child=spawn(step.command,step.args,{cwd:path.join(root,step.directory || '.'),stdio:'inherit',detached:true,env:{...process.env,...step.env}});
    children.add(child);child.once('error',error=>{children.delete(child);failure=1;stop();reject(error);});
    child.once('exit',(code,signal)=>{children.delete(child);if(!stopping && (code!==0 || task.concurrent)){failure=code || (signal?1:0);stop();}if(code && !stopping)reject(Error(`Task failed: ${step.command}`));else resolve();});
  });
}
try{if(task.concurrent)await Promise.all(task.steps.map(execute));else for(const step of task.steps){await execute(step);if(failure || stopping)break;}}catch(error){console.error(error.message);failure=1;stop();}
process.exitCode=failure;
