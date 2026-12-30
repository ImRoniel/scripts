import {mkdir,writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
@@SUPABASE_IMPORT@@

export function storageProvider() {
  const selected=process.env.STORAGE_PROVIDER || 'local';
  if(!['local','supabase'].includes(selected))throw Error('Unsupported STORAGE_PROVIDER');
  const base=path.resolve(process.env.PRIVATE_STORAGE_PATH || '.data/files');
  const safe=(key:string)=>{if(!/^[a-f0-9-]{36}$/.test(key))throw Error('Unsafe storage key');return path.join(base,key);};
  if(selected==='local')return {name:'local',status:async()=>'LOCAL_DEVELOPMENT',put:async(key:string,data:Buffer,_mime:string)=>{await mkdir(base,{recursive:true,mode:0o700});await writeFile(safe(key),data,{flag:'wx',mode:0o600});},get:async(key:string)=>readFile(safe(key))};
  @@SUPABASE_PROVIDER@@
}
