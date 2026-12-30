import {mkdir,writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
import {createClient} from '@supabase/supabase-js';

export function storageProvider() {
  const selected=process.env.STORAGE_PROVIDER || 'local';
  if(!['local','supabase'].includes(selected))throw Error('Unsupported STORAGE_PROVIDER');
  const base=path.resolve(process.env.PRIVATE_STORAGE_PATH || '.data/files');
  const safe=(key:string)=>{if(!/^[a-f0-9-]{36}$/.test(key))throw Error('Unsafe storage key');return path.join(base,key);};
  if(selected==='local')return {name:'local',status:async()=>'LOCAL_DEVELOPMENT',put:async(key:string,data:Buffer,_mime:string)=>{await mkdir(base,{recursive:true,mode:0o700});await writeFile(safe(key),data,{flag:'wx',mode:0o600});},get:async(key:string)=>readFile(safe(key))};
  const url=process.env.SUPABASE_URL;const key=process.env.SUPABASE_SERVICE_ROLE_KEY;const bucket=process.env.SUPABASE_BUCKET;
  if(!url || !key || !bucket)throw Error('Supabase storage UNCONFIGURED; use STORAGE_PROVIDER=local for development');
  const client=createClient(url,key,{auth:{persistSession:false}});
  return {name:'supabase',status:async()=>{const {data,error}=await client.storage.getBucket(bucket);return error?'FAILED':data.public?'FAILED_PUBLIC_BUCKET':'CONFIGURED';},put:async(key:string,data:Buffer,mime:string)=>{safe(key);const info=await client.storage.getBucket(bucket);if(info.error || info.data.public)throw Error('A reachable private bucket is required');const result=await client.storage.from(bucket).upload(key,data,{contentType:mime,upsert:false});if(result.error)throw Error('Supabase upload failed');},get:async(key:string)=>{safe(key);const result=await client.storage.from(bucket).download(key);if(result.error)throw Error('Supabase download failed');return Buffer.from(await result.data.arrayBuffer());}};
}
