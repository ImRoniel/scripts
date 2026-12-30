import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const config=JSON.parse(fs.readFileSync(path.join(root,'newapp.config.json'),'utf8'));
const run=(command,args,cwd)=>{const result=spawnSync(command,args,{cwd,stdio:'inherit'});if(result.status!==0)throw Error(`${command} failed (${result.status || result.error?.message}). Fix the error and rerun npm run setup.`);};
const token=randomBytes(32).toString('hex');
let internalToken=token;
for(const service of config.services){const file=path.join(root,service.directory,'.env');if(fs.existsSync(file)){const existing=fs.readFileSync(file,'utf8').match(/^AI_INTERNAL_TOKEN=(.+)$/m);if(existing)internalToken=existing[1];}}
for(const service of config.services){
  const folder=path.join(root,service.directory);const env=path.join(folder,'.env');
  if(!fs.existsSync(env) && fs.existsSync(env+'.example')){
    const content=fs.readFileSync(env+'.example','utf8').replace(/^SESSION_SECRET=$/m,`SESSION_SECRET=${randomBytes(48).toString('hex')}`).replace(/^AI_INTERNAL_TOKEN=$/m,`AI_INTERNAL_TOKEN=${internalToken}`);
    fs.writeFileSync(env,content,{flag:'wx',mode:0o600});
  }
}
if(process.argv.includes('--env-only'))process.exit(0);
const [major,minor]=process.versions.node.split('.').map(Number);
if(config.cloud==='firebase' && (major<24 || (major===24 && minor<12)))throw Error('Selected Firebase dependencies require Node.js 24.12+. Switch Node versions and rerun npm run setup.');
run('npm',[fs.existsSync(path.join(root,'package-lock.json'))?'ci':'install','--no-audit','--no-fund'],root);
for(const service of config.services){
  const folder=path.join(root,service.directory);
  console.log(`Setup: ${service.id} (${folder})`);
  if(service.runtime==='node'){
    run('npm',[fs.existsSync(path.join(folder,'package-lock.json'))?'ci':'install','--no-audit','--no-fund'],folder);
    if(service.id==='back' && config.database.adapter==='prisma')run('npm',['run','db:generate'],folder);
  }else{
    if(!fs.existsSync(path.join(folder,'.venv/bin/python')))run(process.env.PYTHON || 'python3',['-m','venv','.venv'],folder);
    run(path.join(folder,'.venv/bin/python'),['-m','pip','install','-r','requirements-dev.txt'],folder);
  }
}
fs.rmSync(path.join(root,'.newapp-failed.json'),{force:true});
console.log('Setup completed. Local environment files were preserved. Run npm run check.');
