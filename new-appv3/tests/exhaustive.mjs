import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {defaults,set,normalize,validate} from '../core/config.mjs';
import {technologyAxes as axes,totalAssignments as count} from './space.mjs';
import {home,readJSON} from '../core/util.mjs';
import {identifier} from './matrix.mjs';
import {generate} from '../core/generate.mjs';
import {plan} from '../core/planner.mjs';

const modeIndex=process.argv.indexOf('--mode');const mode=modeIndex>=0?process.argv[modeIndex+1]:'plan';
if(!['plan','generate','runtime'].includes(mode))throw Error('--mode must be plan, generate or runtime');
const directory=path.join(home,'.work','exhaustive');fs.mkdirSync(directory,{recursive:true});
const checkpoint=path.join(directory,`${mode}-checkpoint.json`);const results=path.join(directory,`${mode}-results.jsonl`);
let start=process.argv.includes('--resume') && fs.existsSync(checkpoint)?BigInt(readJSON(checkpoint).next):0n;
const limitIndex=process.argv.indexOf('--limit');const limit=limitIndex>=0?BigInt(process.argv[limitIndex+1]):count;
console.log(`Full finite categorical Cartesian domain: ${count} assignments; mode ${mode}; starting ${start}. Names, ports, role names and description are constrained parameters, not finite technology choices. Multi-select arrays use canonical set order.`);
for(let ordinal=start;ordinal<count && ordinal<start+limit;ordinal++){
  let remaining=ordinal;const config=structuredClone(defaults);config.project.name='exhaustive';
  for(const [key,values] of axes){set(config,key,values[Number(remaining%BigInt(values.length))]);remaining/=BigInt(values.length);}
  let normalized;let error=null;let supported=true;
  try{normalized=validate(normalize(config));}catch(failure){supported=false;error=failure.message;}
  if(supported){
    const id=identifier(normalized);const output=path.join(directory,id);
    try{
      if(mode==='plan')plan(normalized,output);
      else {
        if(!fs.existsSync(output))await generate(normalized,output);
        if(mode==='runtime')for(const task of ['setup','check']){const result=spawnSync('npm',['run',task],{cwd:output,stdio:'inherit',timeout:900000});if(result.status!==0)throw Error(`${task} failed or timed out`);}
      }
    }catch(failure){error=failure.message;}
    fs.appendFileSync(results,JSON.stringify({ordinal:String(ordinal),id,configuration:normalized,mode,status:error?'FAIL':'PASS',reason:error})+'\n');
  }
  fs.writeFileSync(checkpoint,JSON.stringify({next:String(ordinal+1n),total:String(count),mode,complete:ordinal+1n===count})+'\n');
}
