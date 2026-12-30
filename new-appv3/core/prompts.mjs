import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { defaults, dimensions, get, set, preset, normalize, validate, merge } from './config.mjs';
import { home, readJSON } from './util.mjs';
import { plan, preview } from './planner.mjs';

export async function interactive(initial, output) {
  const lines = readline.createInterface({input:process.stdin,crlfDelay:Infinity});
  const iterator = lines[Symbol.asyncIterator]();
  const ask = async (question, fallback = '') => {
    process.stdout.write(`${question}${fallback !== '' ? ` [${fallback}]` : ''}: `);
    const response = await iterator.next();
    if(response.done || ['cancel','q','quit'].includes(response.value.trim().toLowerCase())) throw Error('Generation cancelled (EOF or cancel).');
    return response.value.trim() || fallback;
  };
  const pick = async (title, values, selected = values[0]) => {
    for (;;) {
      console.log(`\n${title}\n${values.map((value,index)=>`${index+1}. ${value}`).join('\n')}`);
      const answer = await ask('Number (q cancels)',String(Math.max(1,values.indexOf(selected)+1)));
      if(/^\d+$/.test(answer) && values[Number(answer)-1] !== undefined) return values[Number(answer)-1];
      console.log('Choose a listed number.');
    }
  };
  const yes = async (title, value = false) => {
    for (;;) {
      const response = (await ask(`${title} (y/n)`,value?'y':'n')).toLowerCase();
      if(['y','yes','n','no'].includes(response)) return ['y','yes'].includes(response);
    }
  };
  let config = structuredClone(initial || defaults);
  try {
    console.log('\nNEWAPP V3 — Project generator\nEnter q to cancel.');
    const mode = initial ? 'Project preset' : await pick('1/3 Configuration mode',['Quick Start','Project preset','Custom architecture','Import configuration']);
    if(mode === 'Project preset' && !initial) {
      const names = fs.readdirSync(path.join(home,'presets')).filter((name)=>name.endsWith('.json')).map((name)=>name.slice(0,-5));
      config = preset(await pick('Preset',names));
    }
    if(mode === 'Import configuration') config = merge(defaults,readJSON(await ask('Configuration JSON path')));
    config.project.name = await ask('Project name',config.project.name);
    if(mode === 'Quick Start') {
      config.frontend.framework = await pick('Web frontend',['react','vue','none']);
      config.mobile.enabled = await yes('Add React Native with Expo?');
      if(config.frontend.framework !== 'none' || config.mobile.enabled) {
        const language = await pick('Client language',['javascript','typescript']);
        config.frontend.language = language; config.mobile.language = language;
        if(config.frontend.framework !== 'none' && await yes('Add Tailwind CSS?')) config.frontend.styling = 'tailwind';
      }
      config.backend.framework = await pick('Backend REST API',['express','fastapi','none']);
      if(config.backend.framework !== 'none') {
        config.database.engine = await pick('Server database',['mongodb','postgresql','none']);
        if(config.backend.framework === 'express' && config.database.engine === 'postgresql' && await yes('Use Prisma instead of pg?')) config.database.adapter = 'prisma';
      }
      if(config.frontend.framework !== 'none' || config.mobile.enabled) config.cloud = await pick('Optional client SDK',['none','supabase','firebase']);
      if(config.backend.framework !== 'none' && await yes('Add Docker setup?')) config.docker = 'backend';
      config.github.actions = await yes('Add GitHub Actions CI?');
      if(await yes('Create and push a GitHub repository?')) {
        config.github = {...config.github,init:true,commit:true,create:true,push:true,visibility:await pick('Repository visibility',['private','public'])};
      }
      config.editor.installExtensions = await yes('Install recommended VS Code extensions?');
      config.editor.open = await yes('Open in VS Code after generation?');
    }
    const edit = async () => {
      for (;;) {
        console.log('\nEdit any configuration key. Type back to return to review.\nExamples: frontend.framework, ai.enabled, authentication.roles');
        const key = await ask('Configuration key','back');
        if(key === 'back') return;
        if(get(config,key) === undefined) { console.log('Unknown key.'); continue; }
        if(dimensions[key]) set(config,key,await pick(key,dimensions[key],get(config,key)));
        else {
          const current = get(config,key);
          const value = await ask(`${key} (arrays/objects use JSON; arrays are multi-select)`, typeof current === 'string' ? current : JSON.stringify(current));
          try { set(config,key,typeof current === 'string' ? value : JSON.parse(value)); } catch(error) { console.log(error.message); }
        }
      }
    };
    if(mode === 'Custom architecture') await edit();
    output = await ask('Destination directory',output || path.resolve(config.project.name));
    for (;;) {
      let result;
      try { config = validate(normalize(config)); result = plan(config,output); preview(result); }
      catch(error) { console.log(`Configuration needs attention:\n${error.message}`); await edit(); continue; }
      const action = await pick('3/3 Review',['Generate project','Edit configuration','Inspect dependencies','Preview folder structure','Save configuration','Export generation plan','Cancel']);
      if(action === 'Cancel') throw Error('Generation cancelled.');
      if(action === 'Generate project') return {config,output};
      if(action === 'Edit configuration') await edit();
      if(action === 'Inspect dependencies') console.log(fs.readFileSync(path.join(home,'registry/dependencies.json'),'utf8'));
      if(action === 'Preview folder structure') console.log(result.directories.map((directory)=>`${directory}/`).join('\n'));
      if(action === 'Save configuration' || action === 'Export generation plan') {
        const filename = await ask('Save to new JSON file');
        fs.writeFileSync(filename,JSON.stringify(action === 'Save configuration' ? config : result,null,2)+'\n',{flag:'wx'});
      }
    }
  } finally { lines.close(); }
}
