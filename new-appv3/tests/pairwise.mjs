import fs from 'node:fs';
import path from 'node:path';
import {matrix,identifier} from './matrix.mjs';
import {validate} from '../core/config.mjs';
import {home,readJSON} from '../core/util.mjs';
import {legacy,presets,integrations} from './cases.mjs';
const axes=['frontend','language','styling','mobile','backend','database','prisma','cloud','additionalApi','ai','chain'];
const values=config=>[config.frontend.framework,config.frontend.language,config.frontend.styling,config.mobile.enabled,config.backend.framework,config.database.engine,config.database.adapter==='prisma',config.cloud,config.additionalApi,config.ai.enabled,config.blockchain.enabled];
function pairs(config){const choices=values(config);const result=[];for(let first=0;first<axes.length;first++)for(let second=first+1;second<axes.length;second++)result.push(JSON.stringify([axes[first],choices[first],axes[second],choices[second]]));return result;}
const candidates=[];const universe=new Set();
for(const config of matrix()){try{validate(config);}catch{continue;}const coverage=pairs(config);for(const pair of coverage)universe.add(pair);candidates.push({config,coverage});}
const completed=new Set();
const records=path.join(home,'docs/results/runtime-records');
for(const filename of fs.readdirSync(records).filter(filename=>filename.endsWith('.json'))){const record=readJSON(path.join(records,filename));if(record.task==='check'&&record.executionStatus==='PASS')completed.add(record.configurationIdentifier);}
const aggregate=path.join(home,'docs/results/runtime.json');
if(fs.existsSync(aggregate))for(const record of readJSON(aggregate))if(record.task==='check'&&record.executionStatus==='PASS')completed.add(record.configurationIdentifier);
const previous=path.join(home,'docs/results/pairwise-cases.json');
const previousCases=fs.existsSync(previous)?readJSON(previous):[];
const covered=new Set();
for(const entry of [...legacy,...presets,...integrations,...previousCases])if(completed.has(entry.id))for(const pair of pairs(entry.config))if(universe.has(pair))covered.add(pair);
const initiallyCovered=covered.size;const selected=[...previousCases];
for(const entry of selected)for(const pair of pairs(entry.config))if(universe.has(pair))covered.add(pair);
while(covered.size<universe.size){
  let best=null;let gain=0;
  for(const candidate of candidates){const score=candidate.coverage.filter(pair=>!covered.has(pair)).length;if(score>gain){best=candidate;gain=score;}}
  if(!best)throw Error('Unreachable pair coverage');
  const id='PAIR-'+identifier(best.config);if(!selected.some(entry=>entry.id===id))selected.push({id,description:'Systematic legacy-topology pairwise runtime case',config:best.config});
  for(const pair of best.coverage)covered.add(pair);
}
fs.writeFileSync(previous,JSON.stringify(selected,null,2)+'\n');
const result={scope:'Exact pair coverage of valid legacy/service topology axes, not all V3 feature dimensions',axes,validCandidateConfigurations:candidates.length,feasiblePairs:universe.size,pairsCoveredByCompletedRuntimeCases:initiallyCovered,plannedPairsCovered:covered.size,selectedSupplementalCases:selected.length,remainingRuntimeCases:selected.filter(entry=>!completed.has(entry.id)).map(entry=>entry.id),runtimeComplete:initiallyCovered===universe.size};
fs.writeFileSync(path.join(home,'docs/results/pairwise-summary.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
