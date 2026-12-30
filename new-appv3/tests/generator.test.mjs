import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {home,readJSON} from '../core/util.mjs';
import {validate,normalize,merge,defaults,preset} from '../core/config.mjs';
import {plan} from '../core/planner.mjs';
import {generate} from '../core/generate.mjs';
import {legacy,presets,integrations,configuration} from './cases.mjs';
const root=path.join(home,'.work','generator-tests-'+randomUUID());fs.mkdirSync(root,{recursive:true});
const cli=(args,options={})=>spawnSync('bash',[path.join(home,'newapp.sh'),...args],{cwd:root,encoding:'utf8',timeout:30000,...options});
test.after(()=>fs.rmSync(root,{recursive:true,force:true}));

test('V2 baseline is unchanged',()=>{assert.equal(createHash('sha256').update(fs.readFileSync(path.join(home,'baseline/newapp-v2.sh'))).digest('hex'),'101858c777150b0b44695f14b6b4546263d675785af9f4b76e859d711981e2d3');});
for(const entry of [...legacy,...presets,...integrations])test(`${entry.id}: ${entry.description} validates and generates`,async()=>{
  validate(entry.config);const output=path.join(root,entry.id);plan(entry.config,output);await generate(entry.config,output);
  assert.deepEqual(readJSON(path.join(output,'newapp.config.json')),entry.config);
  const scripts=readJSON(path.join(output,'package.json')).scripts;
  assert.ok(scripts.setup && scripts.dev && scripts.check);
  for(const service of entry.config.services){assert.ok(fs.existsSync(path.join(output,service.directory,service.runtime==='node'?'package.json':'requirements.txt')));assert.ok(scripts[`dev:${service.id}`]);}
  for(const service of ['front','back','mobile','ai','chain','api'])if(!entry.config.services.some(value=>value.id===service))assert.equal(scripts[`dev:${service}`],undefined);
  if(entry.config.github.actions)assert.ok(readJSON(path.join(output,'.github/workflows/ci.yml')).jobs);
  else assert.equal(fs.existsSync(path.join(output,'.github/workflows/ci.yml')),false);
  if(entry.config.docker!=='none'){const compose=readJSON(path.join(output,'docker-compose.yml'));assert.ok(Object.keys(compose.services).length);}
});
test('V2-042 existing destination and dangling symlink rejected',()=>{assert.throws(()=>plan(legacy[0].config,root),/exists/);fs.symlinkSync(path.join(root,'absent'),path.join(root,'link'));assert.throws(()=>plan(legacy[0].config,path.join(root,'link')),/exists/);});
test('V2-043 invalid names and shell injection rejected',()=>{for(const name of ['../outside','x;touch pwn','$(touch pwn)','a b','-x',''])assert.throws(()=>validate(configuration({frontend:{framework:'react'}},name)));});
test('V2-044 parent directory with spaces',()=>{const output=path.join(root,'parent with spaces','app');const result=cli(['--preset','minimal-web','--name','space-app','--non-interactive','--no-install','--output',output]);assert.equal(result.status,0,result.stderr);assert.ok(fs.existsSync(path.join(output,'client/package.json')));});
test('V2-045 sourcing leaves shell options, cwd and traps intact; successful newapp enters output',()=>{
  const output=path.join(root,'sourced');const script='before=$PWD; options=$(set +o); before_traps=$(trap -p); source "$1"; [[ $PWD == "$before" && $(set +o) == "$options" && $(trap -p) == "$before_traps" ]] || exit 5; newapp --preset minimal-web --name sourced --output "$2" --non-interactive --no-install || exit 6; [[ $PWD == "$2" ]]';
  const result=spawnSync('bash',['-c',script,'fixture',path.join(home,'newapp.sh'),output],{cwd:root,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
test('V2-046 direct invocation supports arguments',()=>{assert.equal(cli(['--version']).stdout.trim(),'3.0.0-alpha.1');});
test('V2-047 cancellation and EOF',()=>{assert.notEqual(cli([],{input:'q\n'}).status,0);assert.notEqual(cli([],{input:''}).status,0);});
test('V2-048 optional tools are not required with no-install',()=>{assert.equal(cli(['--preset','minimal-web','--name','optional','--no-install','--non-interactive']).status,0);});
test('V2-049 failed installation preserves recovery source and never publishes',()=>{
  const bin=path.join(root,'fake-bin');fs.mkdirSync(bin);fs.writeFileSync(path.join(bin,'npm'),'#!/bin/sh\nif [ "$1" = --version ]; then echo test; exit 0; fi\nexit 19\n',{mode:0o755});
  const result=cli(['--preset','minimal-web','--name','failed','--non-interactive'],{env:{...process.env,PATH:bin+path.delimiter+process.env.PATH}});
  assert.notEqual(result.status,0);assert.ok(fs.existsSync(path.join(root,'failed','.newapp-failed.json')));
});
test('V3-005 configuration round-trip and explicit customization',()=>{const source={...preset('torquechain'),project:{...preset('torquechain').project,name:'roundtrip'}};const first=validate(normalize(source));const second=validate(normalize(JSON.parse(JSON.stringify(first))));assert.deepEqual(first,second);assert.equal(cli(['--preset','minimal-web','--name','custom','--set','frontend.language=typescript','--non-interactive','--plan-json']).status,0);});
test('V3-006 unknown keys and incompatible combinations rejected',()=>{assert.throws(()=>merge(defaults,{malicious:'value'}));assert.throws(()=>merge(defaults,JSON.parse('{"__proto__":{}}')));assert.throws(()=>validate(configuration({frontend:{framework:'vue',ui:'shadcn',styling:'tailwind'}})),/requires React/);assert.throws(()=>validate(configuration({backend:{framework:'fastapi'},authentication:{strategy:'session'}})),/requires Express/);});
test('V3-007 dry-run performs no writes or installations',()=>{const before=fs.readdirSync(root).sort();const result=cli(['--preset','torquechain','--name','preview','--non-interactive','--dry-run']);assert.equal(result.status,0,result.stderr);assert.deepEqual(fs.readdirSync(root).sort(),before);});
test('V3-008 noninteractive missing name fails without prompts',()=>{const result=cli(['--preset','minimal-web','--non-interactive'],{input:''});assert.notEqual(result.status,0);assert.match(result.stderr,/Project name/);});
test('V3-039 duplicate active ports rejected',()=>{assert.throws(()=>validate(configuration({frontend:{framework:'react'},backend:{framework:'express'},ports:{frontend:5000}})),/Duplicate ports/);});
test('V3-042 standalone distribution generates and sources',()=>{const build=spawnSync('node',[path.join(home,'scripts/build-release.mjs')],{encoding:'utf8'});assert.equal(build.status,0,build.stderr);const output=path.join(root,'standalone');const result=spawnSync('bash',[path.join(home,'dist/newapp.sh'),'--preset','minimal-web','--name','standalone','--output',output,'--non-interactive','--no-install'],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.ok(fs.existsSync(path.join(output,'client/src/App.jsx')));const source=spawnSync('bash',['-c','source "$1"; newapp --version','fixture',path.join(home,'dist/newapp.sh')],{encoding:'utf8'});assert.equal(source.status,0,source.stderr);});
test('V3-044 master issue integrity',()=>{const directory=path.join(home,'templates/torquechain/project-management');const issues=readJSON(path.join(directory,'issues.json'));assert.equal(issues.length,60);assert.equal(issues.reduce((total,issue)=>total+issue.storyPoints,0),285);const integrity=readJSON(path.join(directory,'integrity.json'));assert.ok(integrity.buildOrder.indexOf('TC-015')<integrity.buildOrder.indexOf('TC-013'));assert.deepEqual(integrity.cycles,[]);});
test('V3-047 secrets are excluded by generated ignore rules',async()=>{const output=path.join(root,'ignore');await generate(legacy[0].config,output);const result=spawnSync('git',['init'],{cwd:output,stdio:'ignore'});assert.equal(result.status,0);for(const file of ['client/.env','server/.data/file','secret.pem','ai-service/models/model.joblib'])assert.equal(spawnSync('git',['check-ignore',file],{cwd:output,stdio:'ignore'}).status,0,file);assert.notEqual(spawnSync('git',['check-ignore','client/.env.example'],{cwd:output,stdio:'ignore'}).status,0);});
for(const visibility of ['private','public'])test(`V2-${visibility==='private'?'040':'041'}: publishing uses explicit isolated command doubles`,()=>{
  const bin=path.join(root,'publish-bin-'+visibility);fs.mkdirSync(bin);const logfile=path.join(bin,'calls.jsonl');
  const tool='#!/usr/bin/env node\nimport fs from "node:fs";fs.appendFileSync(process.env.NEWAPP_TEST_LOG,JSON.stringify(process.argv.slice(1))+"\\n");\n';
  for(const command of ['git','gh'])fs.writeFileSync(path.join(bin,command),tool,{mode:0o755});
  const result=cli(['--preset','minimal-web','--name','publish-'+visibility,'--non-interactive','--no-install','--set','github.init=true','--set','github.commit=true','--set','github.create=true','--set','github.push=true','--set','github.visibility='+visibility],{env:{...process.env,PATH:bin+path.delimiter+process.env.PATH,NEWAPP_TEST_LOG:logfile}});
  assert.equal(result.status,0,result.stderr);const calls=fs.readFileSync(logfile,'utf8');assert.ok(calls.includes('--'+visibility));assert.ok(calls.includes('"push","-u","origin","main"'));
});
test('V2-050 setup environment rerun preserves local edits and shares internal tokens',()=>{
  const output=path.join(root,'PRESET-torquechain');const setup=path.join(output,'scripts/setup.mjs');
  const run=()=>spawnSync('node',[setup,'--env-only'],{cwd:output,encoding:'utf8'});assert.equal(run().status,0);
  const server=path.join(output,'server/.env');const initial=fs.readFileSync(server,'utf8');assert.match(initial,/SESSION_SECRET=[a-f0-9]{96}/);
  fs.appendFileSync(server,'CUSTOM_LOCAL_SETTING=preserved\n');assert.equal(run().status,0);assert.equal(fs.readFileSync(server,'utf8'),initial+'CUSTOM_LOCAL_SETTING=preserved\n');
  assert.equal(initial.match(/^AI_INTERNAL_TOKEN=(.+)$/m)[1],fs.readFileSync(path.join(output,'ai-service/.env'),'utf8').match(/^AI_INTERNAL_TOKEN=(.+)$/m)[1]);
});
test('V2-051 editor operations are opt-in and scoped to selected recommendations',()=>{const settings=readJSON(path.join(root,'PRESET-torquechain/.vscode/extensions.json'));assert.ok(settings.recommendations.includes('ms-python.python'));assert.ok(settings.recommendations.includes('mongodb.mongodb-vscode'));assert.equal(presets[0].config.editor.open,false);});
test('V3-003 configuration export and import reproduce selections',()=>{const filename=path.join(root,'export.json');assert.equal(cli(['--preset','modern-react','--name','exported','--non-interactive','--export-config',filename]).status,0);const result=cli(['--config',filename,'--non-interactive','--plan-json']);assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout).configuration,readJSON(filename));});
test('V3-046 interrupted installation retains generated source and returns to shell',()=>{
  const bin=path.join(root,'interrupted-bin');fs.mkdirSync(bin);fs.writeFileSync(path.join(bin,'npm'),'#!/bin/sh\nif [ "$1" = --version ]; then echo test; exit 0; fi\nkill -INT $$\n',{mode:0o755});
  const result=cli(['--preset','minimal-web','--name','interrupted','--non-interactive'],{env:{...process.env,PATH:bin+path.delimiter+process.env.PATH}});assert.notEqual(result.status,0);assert.ok(fs.existsSync(path.join(root,'interrupted/client/src/App.jsx')));assert.ok(fs.existsSync(path.join(root,'interrupted/.newapp-failed.json')));
});
test('V3-009 doctor only requires selected tools',()=>{const result=cli(['--doctor','--preset','minimal-web','--name','doctor-fixture','--non-interactive']);assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/SKIPPED\s+Docker/);assert.match(result.stdout,/SKIPPED\s+Python/);});
test('V2-052 sourced errors return control without changing caller state',()=>{const result=spawnSync('bash',['-c','before=$PWD; source "$1"; newapp --unknown-option; result=$?; [[ $result != 0 && $PWD == "$before" ]] && printf "shell-alive\\n"','fixture',path.join(home,'newapp.sh')],{cwd:root,encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/shell-alive/);});
test('V3-051 selected framework libraries reject incompatible icons',()=>{assert.throws(()=>validate(configuration({frontend:{framework:'vue',icons:true}})),/Lucide React/);});
test('V3-052 backend organization routes through its generated use case',async()=>{for(const organization of ['layered','clean']){const output=path.join(root,organization);const config=validate(configuration({backend:{framework:'express',language:'typescript',organization}},organization));await generate(config,output);assert.match(fs.readFileSync(path.join(output,'server/controllers/healthController.ts'),'utf8'),/await readHealth/);}});
test('V3-053 standalone contains complete TorqueChain resources without the private master text',()=>{
  const output=path.join(root,'standalone-torquechain');
  const result=spawnSync('bash',[path.join(home,'dist/newapp.sh'),'--preset','torquechain','--name','standalone-torquechain','--output',output,'--non-interactive','--no-install'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  for(const filename of ['client/src/App.tsx','server/package.json','ai-service/requirements.txt','blockchain/contracts/DocumentRegistry.sol','docs/project-management/issues.json','docs/SECURITY-NOTES.md'])assert.ok(fs.existsSync(path.join(output,filename)),filename);
  assert.equal(readJSON(path.join(output,'docs/project-management/issues.json')).length,60);
  assert.equal(fs.existsSync(path.join(output,'docs/project-management/master-extracted.txt')),false);
  assert.equal(readJSON(path.join(output,'blockchain/package.json')).overrides.solc.tmp,'0.2.7');
});
test('V3-054 Firebase engine requirements are selection-specific',()=>{
  const result=cli(['--doctor','--preset','minimal-web','--name','firebase-doctor','--set','cloud=firebase','--non-interactive']);
  const [major,minor]=process.versions.node.split('.').map(Number);
  assert.match(result.stdout,/Firebase runtime.*24.12/);
  assert.equal(result.status,major>24 || (major===24 && minor>=12)?0:1,result.stderr);
});
