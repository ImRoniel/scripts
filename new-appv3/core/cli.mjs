import fs from 'node:fs';
import path from 'node:path';
import { defaults, merge, normalize, validate, preset, set } from './config.mjs';
import { version, home, readJSON, run } from './util.mjs';
import { plan, preview } from './planner.mjs';
import { doctor } from './doctor.mjs';
import { interactive } from './prompts.mjs';
import { publish } from './publish.mjs';
import { generate } from './generate.mjs';

const help = `NEWAPP ${version}\nUsage: newapp [options]\n  --help, --version, --list-presets, --doctor\n  --preset <id>             Load a versioned project preset\n  --config <file.json>      Import configuration (never executable)\n  --name <name>            Project name\n  --output <directory>     Exact new project directory\n  --set <key>=<value>       Override a known option; arrays use JSON\n  --dry-run                Validate and print plan; no filesystem changes\n  --plan-json              Print machine-readable plan (implies dry-run)\n  --export-config <file>   Save normalized configuration; no generation\n  --no-install             Generate source without downloading dependencies\n  --non-interactive        Never prompt; name and valid selections required\n\nNo arguments opens Quick Start / Preset / Custom / Import selection.\nImported GitHub/editor actions default off unless --allow-external is explicit.\nSource newapp.sh for the newapp function; successful generation enters its folder.\n`;

async function main() {
  const argumentsList = process.argv.slice(2);
  const options = { overrides:[] };
  const booleans = new Set(['help','version','list-presets','doctor','dry-run','no-install','non-interactive','plan-json','allow-external']);
  const valued = new Set(['preset','config','name','output','set','export-config']);
  for(let index=0;index<argumentsList.length;index++) {
    const argument = argumentsList[index];
    if(!argument.startsWith('--')) throw Error(`Unexpected argument: ${argument}`);
    const key = argument.slice(2);
    if(booleans.has(key)) options[key]=true;
    else if(valued.has(key)) {
      const value = argumentsList[++index];
      if(!value || value.startsWith('--')) throw Error(`${argument} requires a value`);
      if(key === 'set') options.overrides.push(value); else if(options[key]) throw Error(`Repeated option: ${argument}`); else options[key]=value;
    } else throw Error(`Unknown option: ${argument}. See --help.`);
  }
  if(options.help) { console.log(help); return; }
  if(options.version) { console.log(version); return; }
  if(options['list-presets']) {
    for(const filename of fs.readdirSync(path.join(home,'presets')).sort()) if(filename.endsWith('.json')) { const selected=preset(filename.slice(0,-5)); console.log(`${selected.preset.padEnd(24)} ${selected.frontend.framework} / ${selected.backend.framework}${selected.ai.enabled?' / AI':''}${selected.blockchain.enabled?' / blockchain':''}`); }
    return;
  }
  if(options.preset && options.config) throw Error('Use either --preset or --config, then --set to customize.');
  let config = options.preset ? preset(options.preset) : options.config ? merge(defaults,readJSON(options.config)) : structuredClone(defaults);
  if(options.config && !options['allow-external']) { config.github = {...config.github,init:false,commit:false,create:false,push:false}; config.editor={open:false,installExtensions:false}; }
  for(const override of options.overrides) {
    const separator=override.indexOf('=');
    if(separator < 1) throw Error('--set requires key=value');
    const key=override.slice(0,separator); const value=override.slice(separator+1);
    let parsed=value;
    try { parsed=JSON.parse(value); } catch { }
    set(config,key,parsed);
  }
  if(options.name) config.project.name=options.name;
  if(options.doctor && !options.preset && !options.config && !options.name && options.overrides.length === 0) { await doctor(); return; }
  let output=options.output;
  if(!options['non-interactive'] && !options['dry-run'] && !options['plan-json'] && !options['export-config'] && !options.doctor) ({config,output}=await interactive(options.preset || options.config || options.name ? config : undefined,output));
  config=validate(normalize(config));
  if(options.doctor) { const findings=await doctor(config,output || config.project.name); if(findings.some((finding)=>['MISSING','CONFLICT'].includes(finding.status))) process.exitCode=1; return; }
  const result=plan(config,output);
  if(options['dry-run'] || options['plan-json']) { if(options['plan-json']) console.log(JSON.stringify(result,null,2)); else preview(result); return; }
  if(options['export-config']) { fs.writeFileSync(options['export-config'],JSON.stringify(config,null,2)+'\n',{flag:'wx'}); return; }
  preview(result);
  if(!options['no-install']) {
    const findings=await doctor(config,result.output);
    if(findings.some((finding)=>['MISSING','CONFLICT'].includes(finding.status))) throw Error('Required tools are unavailable. Resolve diagnostics or use --no-install.');
  }
  console.log('\nGenerating project files…');
  await generate(config,result.output);
  try {
    if(!options['no-install']) run('bash',[path.join(home,'core/installer.sh'),result.output]);
    publish(config,result.output);
  } catch(error) {
    fs.writeFileSync(path.join(result.output,'.newapp-failed.json'),JSON.stringify({status:'FAILED',recovery:'Inspect output above, then run npm run setup. Publishing is not retried automatically.'},null,2)+'\n');
    throw Error(`${error.message}\nProject preserved: ${result.output}\nRecovery: cd ${JSON.stringify(result.output)} && npm run setup`);
  }
  console.log(`\nReady: ${result.output}\n${options['no-install']?'Next: npm run setup, then npm run dev':'Next: npm run dev'}\nVerify: npm run check`);
  try { fs.writeSync(3,result.output); } catch { }
}
main().catch((error)=>{ console.error(`NEWAPP: ${error.message}`); process.exitCode=1; });
