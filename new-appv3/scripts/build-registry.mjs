import fs from 'node:fs';
import path from 'node:path';
import {defaults,dimensions} from '../core/config.mjs';
import {home,versions} from '../core/util.mjs';
function schema(value,key='') {
  if(dimensions[key])return {type:'string',enum:dimensions[key]};
  if(value===null)return {type:['string','null']};
  if(Array.isArray(value))return {type:'array',items:key==='services'?{type:'object',additionalProperties:false,properties:{id:{type:'string'},directory:{type:'string'},runtime:{enum:['node','python']},port:{type:'integer',minimum:1024,maximum:65535}},required:['id','directory','runtime','port']}:{type:'string'}};
  if(typeof value==='object')return {type:'object',additionalProperties:false,properties:Object.fromEntries(Object.entries(value).map(([name,child])=>[name,schema(child,key?`${key}.${name}`:name)]))};
  return {type:typeof value==='number'?'integer':typeof value,...(key==='schemaVersion'?{const:1}:{}),...(key.startsWith('ports.')?{minimum:1024,maximum:65535}:{})};
}
fs.writeFileSync(path.join(home,'registry/config.schema.json'),JSON.stringify({$schema:'https://json-schema.org/draft/2020-12/schema',$id:'https://newapp.local/schema/v1',title:'NEWAPP V3 configuration',...schema(defaults)},null,2)+'\n');
const rules=[
  {id:'react-libraries',requires:['react'],when:['shadcn','zustand','redux','recharts'],conflicts:['vue','no-frontend']},
  {id:'vue-state',requires:['vue'],when:['pinia'],conflicts:['react','no-frontend']},
  {id:'sessions',requires:['express','persistent-database'],when:['session'],conflicts:['fastapi','no-backend','no-database']},
  {id:'rbac',requires:['session'],when:['rbac','grants'],conflicts:['no-authentication']},
  {id:'private-storage',requires:['session'],when:['local-storage','supabase-storage'],conflicts:['no-authentication']},
  {id:'prisma',requires:['express','postgresql'],when:['prisma'],conflicts:['mongodb','fastapi']},
  {id:'blockchain',requires:['node','sha256'],when:['blockchain'],conflicts:['hashing-disabled']},
  {id:'ports',requires:['unique-selected-ports'],when:['multi-service'],conflicts:['duplicate-port']},
  {id:'publishing',requires:['git','gh-authenticated','initial-commit'],when:['github-push'],conflicts:['no-repository']},
];
const generatorOwners={project:'core/generate.mjs',frontend:'generators/frontend.mjs',mobile:'generators/mobile.mjs',backend:'generators/backend.mjs',database:'generators/database.mjs',authentication:'generators/backend.mjs',storage:'generators/backend.mjs',cloud:'generators/cloud.mjs',ai:'generators/python.mjs',blockchain:'generators/blockchain.mjs',testing:'generators/tooling.mjs',docker:'generators/devops.mjs',github:'generators/devops.mjs',documentation:'generators/documentation.mjs'};
const technologies=Object.entries(dimensions).flatMap(([category,values])=>values.map(identifier=>({identifier:`${category}:${identifier}`,category,displayName:identifier,requires:rules.filter(rule=>rule.when.includes(identifier)).flatMap(rule=>rule.requires),conflicts:rules.filter(rule=>rule.when.includes(identifier)).flatMap(rule=>rule.conflicts),runtimePrerequisites:identifier==='firebase'?['node>=24.12']:category.startsWith('ai.')||identifier==='fastapi'?['node>=22.18','python>=3.12','python3-venv']:category==='docker'&&identifier!=='none'?['node>=22.18','docker','docker-compose']:['node>=22.18'],compatibleVersions:versions.npm[identifier]?.version || 'see dependencies.json',generator:identifier==='fastapi'?'generators/python.mjs':generatorOwners[category.split('.')[0]],verification:'tests/matrix.mjs and tests/runtime.mjs'})));
fs.writeFileSync(path.join(home,'registry/technologies.json'),JSON.stringify({schemaVersion:1,dimensions,rules,technologies,freeParameters:{projectName:'validated identifier',description:'bounded text',ports:'injective active service assignment in 1024..65535',roles:'unique configured uppercase identifiers'},booleanDimensions:['frontend.router','frontend.forms','frontend.query','frontend.icons','mobile.enabled','mobile.router','additionalApi','ai.enabled','ai.jupyter','ai.matplotlib','blockchain.enabled','storage.hashing','storage.versioning','research','github.actions','github.init','github.commit','github.create','github.push','github.codeowners','editor.open','editor.installExtensions']},null,2)+'\n');
console.log('Configuration schema and technology registry updated.');
