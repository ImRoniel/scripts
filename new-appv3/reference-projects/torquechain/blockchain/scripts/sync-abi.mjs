import fs from 'node:fs';
import path from 'node:path';
const source='deployments/'+(process.env.CHAIN_ID || '31337')+'.json';
if(!fs.existsSync(source))throw Error('Deploy locally first');
const destination=path.resolve('../server/integration-artifacts');
fs.mkdirSync(destination,{recursive:true});fs.copyFileSync(source,path.join(destination,'registry.json'));console.log(destination);
