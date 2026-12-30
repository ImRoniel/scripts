import fs from 'node:fs';
import path from 'node:path';
import {write} from './util.mjs';
import {frontend} from '../generators/frontend.mjs';
import {mobile} from '../generators/mobile.mjs';
import {backend} from '../generators/backend.mjs';
import {python} from '../generators/python.mjs';
import {blockchain} from '../generators/blockchain.mjs';
import {tooling} from '../generators/tooling.mjs';
import {devops} from '../generators/devops.mjs';
import {documentation} from '../generators/documentation.mjs';

export async function generate(config,root){
  fs.mkdirSync(path.dirname(root),{recursive:true});
  fs.mkdirSync(root);
  write(root,'newapp.config.json',config);
  for(const service of config.services){
    if(service.id==='front')frontend(root,config,service);
    else if(service.id==='mobile')mobile(root,config,service);
    else if(service.id==='chain')blockchain(root,config,service);
    else if(service.runtime==='python')python(root,config,service);
    else backend(root,config,service);
  }
  tooling(root,config);devops(root,config);documentation(root,config);
}
