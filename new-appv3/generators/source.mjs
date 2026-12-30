import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { home, write } from '../core/util.mjs';
export function source(root, file, destination, typed, replacements = {}) {
  let text=fs.readFileSync(path.join(home,'templates',file),'utf8');
  for(const [key,value] of Object.entries(replacements)) text=text.replaceAll(`@@${key}@@`,value);
  if(/@@[A-Z_]+@@/.test(text))throw Error(`Unresolved template token in ${file}`);
  write(root,destination,typed?text:stripTypeScriptTypes(text,{mode:'transform',sourceMap:false}));
}
