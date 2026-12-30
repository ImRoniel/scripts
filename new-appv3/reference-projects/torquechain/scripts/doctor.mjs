import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {spawnSync} from 'node:child_process';
const config=JSON.parse(fs.readFileSync('newapp.config.json','utf8'));
const [major,minor]=process.versions.node.split('.').map(Number);
if(config.cloud==='firebase' && (major<24 || (major===24 && minor<12))){console.log('CONFLICT Firebase dependencies require Node.js 24.12+');process.exitCode=1;}
for(const service of config.services){
  let installed=fs.existsSync(path.join(service.directory,service.runtime==='node'?'node_modules':'.venv/bin/python'));
  if(installed && service.runtime==='node'){const result=spawnSync('npm',['ls','--depth=0'],{cwd:service.directory,stdio:'inherit',timeout:30000});installed=result.status===0;}
  if(installed && service.runtime==='python'){
    const executable=path.resolve(service.directory,'.venv/bin/python');
    const modules=service.id==='ai'?'fastapi,uvicorn,numpy,pandas,sklearn,joblib':`fastapi,uvicorn${service.id==='back' && config.database.engine!=='none'?config.database.engine==='mongodb'?',pymongo':',psycopg':''}`;
    installed=spawnSync(executable,['-c','import '+modules],{stdio:'inherit',timeout:30000}).status===0;
    if(installed)installed=spawnSync(executable,['-m','pip','check'],{stdio:'inherit',timeout:30000}).status===0;
  }
  console.log(`${installed?'READY':'MISSING'} ${service.id} dependencies${installed?'':': run npm run setup'}`);
  if(!installed)process.exitCode=1;
  await new Promise(resolve=>{const server=net.createServer();server.once('error',()=>{console.log(`WARNING port ${service.port} occupied (${service.id})`);resolve();});server.listen(service.port,'127.0.0.1',()=>server.close(()=>{console.log(`READY port ${service.port} (${service.id})`);resolve();}));});
}
if(config.docker!=='none'){const result=spawnSync('docker',['compose','config','--quiet'],{stdio:'inherit'});console.log(`${result.status===0?'READY':'MISSING'} Docker Compose configuration`);if(result.status)process.exitCode=1;}
