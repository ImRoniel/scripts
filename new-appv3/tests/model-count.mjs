import fs from 'node:fs';
import path from 'node:path';
import {defaults,dimensions,merge,normalize,validate} from '../core/config.mjs';
import {home} from '../core/util.mjs';
import {totalAssignments,technologyAxes} from './space.mjs';

function* product(entries,index=0,value={}){
  if(index===entries.length){yield {...value};return;}
  const [key,choices]=entries[index];
  for(const choice of choices){value[key]=choice;yield* product(entries,index+1,value);}
}
const frontAxes=Object.entries(dimensions).filter(([key])=>key.startsWith('frontend.') && key!=='frontend.framework').map(([key,values])=>[key.slice(9),values]);
for(const key of ['router','forms','query','icons'])frontAxes.push([key,[false,true]]);
const frontendCounts={};let frontChecked=0;let validFrontend=0;
for(const framework of ['none','react','vue'])for(const authentication of [false,true]){
  const key=framework+':'+authentication;frontendCounts[key]=0;
  for(const selection of product(frontAxes)){
    const base=merge(defaults,{project:{name:'model'},frontend:{...selection,framework},backend:{framework:'express'},database:{engine:'mongodb'},authentication:{strategy:authentication?'session':'none'}});
    frontChecked++;
    try{validate(normalize(base));frontendCounts[key]++;validFrontend++;}catch{}
  }
}
const github=[];
for(const choices of product(['init','commit','create','push'].map(key=>[key,[false,true]]))){
  try{validate(normalize(merge(defaults,{project:{name:'model'},frontend:{framework:'react'},github:choices})));github.push(choices);}catch{}
}
const factors={architecture:6,backendLanguage:2,backendOrganization:5,backendOpenapi:2,mobileLanguage:2,documentation:4,testing:4,aiType:5,aiJupyter:2,aiMatplotlib:2,aiDemonstrationSubsets:32,blockchainTemplate:3,versioning:2,research:2,githubValidActionSequences:github.length,githubVisibility:2,githubActions:2,githubCodeowners:2,editorOpen:2,editorInstallExtensions:2,deploymentSubsets:32};
const independentFactor=Object.values(factors).reduce((total,value)=>total*BigInt(value),1n);
const topologyAxes=[['front',['none','react','vue']],['mobile',[false,true]],['backend',['none','express','fastapi']],['database',['none','mongodb','postgresql']],['adapter',['auto','prisma']],['ai',[false,true]],['chain',[false,true]],['additionalApi',[false,true]],['layout',['classic','workspace','single']],['docker',dimensions.docker],['auth',['none','authenticated','rbac','grants']],['storage',dimensions['storage.provider']],['hashing',[false,true]],['cloud',['none','supabase','firebase']]];
let topologyChecked=0;let topologyValid=0;let weighted=0n;let frontRepresentatives=0;
const validGroups=[];
for(const selection of product(topologyAxes)){
  topologyChecked++;
  const auth=selection.auth!=='none';
  if(selection.database==='none' && selection.adapter==='prisma')continue;
  if(selection.adapter==='prisma' && (selection.backend!=='express' || selection.database!=='postgresql'))continue;
  if(selection.database!=='none' && selection.backend==='none')continue;
  if(auth && (selection.backend!=='express' || selection.database==='none'))continue;
  if(selection.storage!=='none' && !auth)continue;
  if(selection.chain && !selection.hashing)continue;
  if(selection.cloud!=='none' && selection.front==='none' && !selection.mobile)continue;
  const config=normalize(merge(defaults,{project:{name:'model',layout:selection.layout},frontend:{framework:selection.front},mobile:{enabled:selection.mobile},backend:{framework:selection.backend},database:{engine:selection.database,adapter:selection.adapter},ai:{enabled:selection.ai},blockchain:{enabled:selection.chain},additionalApi:selection.additionalApi,docker:selection.docker,authentication:{strategy:auth?'session':'none',authorization:selection.auth==='none'?'authenticated':selection.auth},storage:{provider:selection.storage,hashing:selection.hashing},cloud:selection.cloud}));
  try{validate(config);}catch{continue;}
  topologyValid++;
  const choices=frontendCounts[selection.front+':'+auth]*(selection.mobile?2:1);
  weighted+=BigInt(choices);frontRepresentatives+=choices;
  validGroups.push({...selection,frontendChoices:frontendCounts[selection.front+':'+auth],mobileRouterChoices:selection.mobile?2:1});
}
const result={method:'Exact factorized counting of normalized finite technology selections, independently validated frontend factors and service topology factors',validTechnologySelections:String(weighted*independentFactor),topologyChecked,topologyValid,frontendChecked:frontChecked,validFrontend,frontendCounts,independentFactors:factors,independentFactor:String(independentFactor),validatedFactorAssignments:frontChecked+topologyChecked,fullAssignmentsIndividuallyEnumerated:false,fullRuntimeExhaustive:false,parametersExcluded:{projectIdentity:'Names/descriptions/preset labels do not change technology compatibility',ports:'Arbitrary injective assignments in 1024..65535; validator checks actual supplied values',roles:'Arbitrary unique uppercase role identifiers; includes a configured non-admin registration role',maxUploadBytes:'Integer 1..52428800'},canonicalization:['Database auto resolves to exactly one adapter; only Prisma is a second adapter choice','AI demonstrations and deployment targets counted as unordered unique sets; ordering does not change dependencies or generation paths','Empty disabled choices retain finite metadata selections and are counted; no claimed runtime equivalence']};
fs.mkdirSync(path.join(home,'docs/results'),{recursive:true});
result.totalCategoricalAssignments=String(totalAssignments);
result.invalidCategoricalAssignments=String(totalAssignments-BigInt(result.validTechnologySelections));
result.parametersExcluded.apiPrefix='Validated configurable API prefix; arbitrary path values are not finite technology choices';
result.axes=technologyAxes;
fs.writeFileSync(path.join(home,'docs/results/model-count.json'),JSON.stringify(result,null,2)+'\n');
fs.writeFileSync(path.join(home,'docs/results/model-valid-groups.json'),JSON.stringify(validGroups)+'\n');
console.log(JSON.stringify(result,null,2));
