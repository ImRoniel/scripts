import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {presets,legacy,integrations} from './cases.mjs';
import {home,versions} from '../core/util.mjs';
import {generate} from '../core/generate.mjs';
import {validate} from '../core/config.mjs';

const directory=path.join(home,'.work','runtime');fs.mkdirSync(directory,{recursive:true});
const resultsFile=path.join(home,'docs/results/runtime.json');fs.mkdirSync(path.dirname(resultsFile),{recursive:true});
const recordsDirectory=path.join(home,'docs/results/runtime-records');fs.mkdirSync(recordsDirectory,{recursive:true});
const records=fs.existsSync(resultsFile)?JSON.parse(fs.readFileSync(resultsFile,'utf8')):[];
for(const filename of fs.readdirSync(recordsDirectory).filter(filename=>filename.endsWith('.json'))){const record=JSON.parse(fs.readFileSync(path.join(recordsDirectory,filename),'utf8'));const index=records.findIndex(value=>value.testIdentifier===record.testIdentifier);if(index<0)records.push(record);else records[index]=record;}
const matrixIndex=process.argv.indexOf('--matrix');
const selected=matrixIndex>=0?JSON.parse(fs.readFileSync(process.argv[matrixIndex+1],'utf8')):process.argv.includes('--legacy')?legacy:process.argv.includes('--integrations')?integrations:presets;
const taskIndex=process.argv.indexOf('--task');const selectedTask=taskIndex>=0?process.argv[taskIndex+1]:null;
if(selectedTask && !['setup','check'].includes(selectedTask))throw Error('--task must be setup or check');
const filterIndex=process.argv.indexOf('--only');const filter=filterIndex>=0?process.argv[filterIndex+1]:null;
const limitIndex=process.argv.indexOf('--limit');const limit=limitIndex>=0?Number(process.argv[limitIndex+1]):selected.length;
const executed=[];
for(const entry of selected.filter(entry=>!filter || entry.id.includes(filter)).slice(0,limit)){
  const output=path.join(directory,entry.id);
  if(!fs.existsSync(output)){const config=validate(structuredClone(entry.config));config.github={...config.github,init:false,commit:false,create:false,push:false};config.editor={open:false,installExtensions:false};await generate(config,output);}
  else if(process.argv.includes('--refresh')){const result=spawnSync(process.execPath,[path.join(home,'scripts/refresh-fixture.mjs'),output],{stdio:'inherit'});if(result.status!==0)throw Error(`Refresh failed: ${entry.id}`);}
  if(process.argv.includes('--reuse-python'))for(const service of entry.config.services.filter(service=>service.runtime==='python')){const location=path.join(output,service.directory,'.venv');if(!fs.existsSync(location))fs.symlinkSync(path.join(home,'.work/torquechain/ai-service/.venv'),location);}
  for(const task of selectedTask?[selectedTask]:['setup','check']){
    if(process.argv.includes('--resume') && records.some(record=>record.configurationIdentifier===entry.id && record.task===task && record.executionStatus==='PASS'))continue;
    const logfile=path.join(directory,`${entry.id}-${task}.log`);const log=fs.openSync(logfile,'w');console.log(`${entry.id}: ${task}`);
    const result=spawnSync('npm',['run',task],{cwd:output,stdio:['ignore',log,log],detached:true,timeout:900000,env:{...process.env,CI:'true'}});if(result.signal)try{process.kill(-result.pid,'SIGKILL');}catch{}fs.closeSync(log);
    const record={testIdentifier:`RUNTIME-${entry.id}-${task}`,configurationIdentifier:entry.id,description:entry.description,task,expectedOutcome:'Exit status 0 with real installed dependencies',actualOutcome:`Exit ${result.status}; ${result.signal || ''}`,executionStatus:result.status===0?'PASS':result.signal==='SIGTERM'?'BLOCKED':'FAIL',dependencyVersions:{node:process.version,registryCapturedAt:versions.capturedAt},failureReason:result.status===0?null:fs.readFileSync(logfile,'utf8').slice(-5000),mockedVersusLive:'Real installation and generated component tests; database unit tests explicitly use fixtures; live integration depends on TEST_DATABASE_URL',logfile:path.relative(home,logfile)};
    executed.push(record);
    const index=records.findIndex(value=>value.testIdentifier===record.testIdentifier);if(index<0)records.push(record);else records[index]=record;
    const temporary=path.join(recordsDirectory,record.testIdentifier+'.tmp');
    fs.writeFileSync(temporary,JSON.stringify(record,null,2)+'\n');fs.renameSync(temporary,path.join(recordsDirectory,record.testIdentifier+'.json'));
    console.log(`${record.executionStatus}: ${logfile}`);if(result.status!==0)break;
  }
}
process.exitCode=executed.some(record=>record.executionStatus!=='PASS')?1:0;
