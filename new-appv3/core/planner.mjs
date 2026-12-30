import path from 'node:path';
import fs from 'node:fs';
import { exists } from './util.mjs';
export function plan(config, output) {
  const target = path.resolve(output || config.project.name);
  if (target === path.parse(target).root || exists(target)) throw Error(`Destination already exists or is unsafe: ${target}`);
  let parent = path.dirname(target);
  while (!exists(parent)) parent = path.dirname(parent);
  if (!fs.statSync(parent).isDirectory()) throw Error(`Destination parent is not a directory: ${parent}`);
  fs.accessSync(parent, fs.constants.W_OK);
  return {
    configuration: config, output: target,
    directories: [...config.services.map((service) => service.directory), 'scripts','docs', ...(config.research ? ['datasets','docs/research'] : [])],
    requiredEnvironment: [ ...(config.database.engine !== 'none' ? ['DATABASE_URL'] : []), ...(config.authentication.strategy === 'session' ? ['SESSION_SECRET','CLIENT_ORIGIN'] : []), ...(config.storage.provider === 'supabase' ? ['STORAGE_PROVIDER (defaults to local)','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_BUCKET'] : []), ...(config.blockchain.enabled ? ['CHAIN_RPC_URL','CHAIN_ID','CONTRACT_ADDRESS'] : []) ],
    externalActions: Object.entries(config.github).filter(([key,value]) => ['create','push'].includes(key) && value).map(([key]) => key),
  };
}
export function preview(result) {
  const config = result.configuration;
  console.log(`\nNEWAPP V3 — Review\nProject: ${config.project.name}\nOutput: ${result.output}\nPreset: ${config.preset || 'custom'}\nArchitecture: ${config.project.architecture} / ${config.project.layout}`);
  for (const service of config.services) console.log(`  ${service.directory}/ — ${service.runtime} port ${service.port}`);
  console.log(`Database: ${config.database.engine} (${config.database.adapter})\nAuthentication: ${config.authentication.strategy} / ${config.authentication.authorization}\nStorage: ${config.storage.provider}\nTesting: ${config.testing}\nDocker: ${config.docker}\nClient SDK: ${config.cloud}\nPublishing: ${config.github.push ? config.github.visibility : 'disabled'}\nEnvironment: ${result.requiredEnvironment.join(', ') || 'none'}\nFolders: ${result.directories.join(', ')}`);
}
