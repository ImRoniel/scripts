import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {home,readJSON} from '../core/util.mjs';

const cache=new Map();
const configurations={};
const fixtures=[['torquechain',path.join(home,'.work/torquechain')],...fs.readdirSync(path.join(home,'.work/runtime'),{withFileTypes:true}).filter(entry=>entry.isDirectory()).map(entry=>[entry.name,path.join(home,'.work/runtime',entry.name)])];
for(const [identifier,directory] of fixtures){
  const manifest=path.join(directory,'newapp.config.json');if(!fs.existsSync(manifest))continue;
  const config=readJSON(manifest);const services={};
  for(const service of [{id:'root',directory:'.',runtime:'node'},...config.services]){
    const location=path.join(directory,service.directory);
    if(service.runtime==='node'){
      const filename=path.join(location,'package.json');if(!fs.existsSync(filename))continue;
      const dependencies=readJSON(filename);const packages={};
      for(const name of Object.keys({...dependencies.dependencies,...dependencies.devDependencies})){
        const installed=path.join(location,'node_modules',name,'package.json');packages[name]=fs.existsSync(installed)?readJSON(installed).version:'NOT INSTALLED';
      }
      if(service.id==='chain')for(const name of ['tmp','zod']){const filename=path.join(location,'node_modules',name,'package.json');if(fs.existsSync(filename))packages[name]=readJSON(filename).version;}
      services[service.id]=packages;
    }else{
      const interpreter=path.join(location,'.venv/bin/python');if(!fs.existsSync(interpreter))continue;
      const environment=fs.realpathSync(path.join(location,'.venv'));
      if(!cache.has(environment)){
        const result=spawnSync(interpreter,['-m','pip','list','--format=json','--disable-pip-version-check'],{encoding:'utf8',timeout:30000});
        cache.set(environment,result.status===0?Object.fromEntries(JSON.parse(result.stdout).map(value=>[value.name,value.version])):{error:'pip list failed'});
      }
      services[service.id]=cache.get(environment);
    }
  }
  configurations[identifier]=services;
}
fs.writeFileSync(path.join(home,'docs/results/installed-versions.json'),JSON.stringify(configurations,null,2)+'\n');
console.log('Recorded observed dependency versions for '+Object.keys(configurations).length+' isolated workspaces.');
