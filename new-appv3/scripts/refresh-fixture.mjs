import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {generate} from '../core/generate.mjs';
import {normalize,validate} from '../core/config.mjs';
import {home,readJSON} from '../core/util.mjs';
const destination=path.resolve(process.argv[2]);
if(!destination.startsWith(path.join(home,'.work')+path.sep))throw Error('Refresh is restricted to generator-owned .work fixtures');
const config=validate(normalize(readJSON(path.join(destination,'newapp.config.json'))));
const temporary=path.join(home,'.work',`refresh-${randomUUID()}`);
try{await generate(config,temporary);fs.cpSync(temporary,destination,{recursive:true,force:true});}finally{fs.rmSync(temporary,{recursive:true,force:true});}
