import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {configuration} from './cases.mjs';
import {validate,dimensions} from '../core/config.mjs';
import {plan} from '../core/planner.mjs';
import {home} from '../core/util.mjs';
import {generate} from '../core/generate.mjs';

export function* matrix(){
  for(const framework of ['none','react','vue'])
  for(const language of ['javascript','typescript'])
  for(const styling of ['css','tailwind'])
  for(const mobile of [false,true])
  for(const backend of ['none','express','fastapi'])
  for(const engine of ['none','mongodb','postgresql'])
  for(const prisma of [false,true])
  for(const cloud of ['none','supabase','firebase'])
  for(const additionalApi of [false,true])
  for(const ai of [false,true])
  for(const blockchain of [false,true]){
    const input={frontend:{framework,language,styling},mobile:{enabled:mobile,language},backend:{framework:backend},database:{engine,adapter:prisma?'prisma':'auto'},cloud,additionalApi,ai:{enabled:ai},blockchain:{enabled:blockchain}};
    yield configuration(input,'matrix-app');
  }
}
export const identifier=config=>createHash('sha256').update(JSON.stringify(config)).digest('hex').slice(0,16);
if(process.argv[1]===new URL(import.meta.url).pathname){
  fs.mkdirSync(path.join(home,'docs/results'),{recursive:true});
  const target=path.join(home,'docs/results/matrix.jsonl');
  const descriptor=fs.openSync(target,'w');const seen=new Set();let valid=0;let invalid=0;let duplicate=0;let generated=0;let failedGeneration=0;
  const generation=process.argv.includes('--generate');
  fs.mkdirSync(path.join(home,'.work'),{recursive:true});
  const fixtures=generation?fs.mkdtempSync(path.join(home,'.work/matrix-')):null;
  for(const config of matrix()){
    const id=identifier(config);if(seen.has(id)){duplicate++;continue;}seen.add(id);
    let status='PASS';let reason=null;
    try{validate(config);plan(config,path.join(home,'.work','plans',id));valid++;}catch(error){status='SKIPPED WITH REASON';reason=error.message;invalid++;}
    if(status==='PASS' && generation){const output=path.join(fixtures,id);try{await generate(config,output);generated++;}catch(error){status='FAIL';reason=error.message;failedGeneration++;}finally{fs.rmSync(output,{recursive:true,force:true});}}
    fs.writeSync(descriptor,JSON.stringify({testIdentifier:'MATRIX-PLAN',configurationIdentifier:id,description:'Legacy service topology Cartesian matrix',expectedOutcome:'Accept supported configurations and reject conflicts',actualOutcome:reason || 'Validated and planned',executionStatus:status,dependencyVersions:'registry/dependencies.json',failureReason:reason,mockedVersusLive:'No runtime execution',configuration:config})+'\n');
  }
  fs.closeSync(descriptor);
  if(fixtures)fs.rmSync(fixtures,{recursive:true,force:true});
  const summary={scope:'Exhaustive enumerated legacy/service topology dimensions only; not the entire V3 configuration space',dimensions:{frontend:['none','react','vue'],language:['javascript','typescript'],styling:['css','tailwind'],mobile:[false,true],backend:['none','express','fastapi'],database:['none','mongodb','postgresql'],prisma:[false,true],cloud:['none','supabase','firebase'],additionalApi:[false,true],ai:[false,true],blockchain:[false,true]},valid,invalid,deduplicatedIdenticalNormalizedConfigurations:duplicate,validated:valid,generated:0,installed:0,runtimeTested:0,totalFullV3Configurations:null,unexecutedFullDimensions:Object.keys(dimensions).filter(key=>!['frontend.framework','frontend.language','frontend.styling','backend.framework','database.engine','cloud'].includes(key)),fullEnumeration:'node tests/exhaustive.mjs --mode plan --resume'};
  summary.generated=generated;summary.failedGeneration=failedGeneration;
  fs.writeFileSync(path.join(home,'docs/results/matrix-summary.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary,null,2));process.exitCode=failedGeneration?1:0;
}
