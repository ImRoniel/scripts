import { write, dependencies } from '../core/util.mjs';
import { source } from './source.mjs';
export function database(root,config,directory,manifest,typed) {
  const extension=typed?'ts':'js';
  const adapter=config.database.adapter;
  const imports={none:'',mongoose:"import mongoose from 'mongoose';",pg:"import pg from 'pg';",prisma:"import {PrismaPg} from '@prisma/adapter-pg';\nimport {PrismaClient} from '../generated/prisma/client.js';"};
  let implementation='export async function status(){return "none";}\nexport async function close(){}\n';
  if(adapter==='mongoose') {
    Object.assign(manifest.dependencies,dependencies(['mongoose']));
    implementation=`export async function connect(){if(mongoose.connection.readyState!==1)await mongoose.connect(process.env.DATABASE_URL || '',{serverSelectionTimeoutMS:2500});}\nexport async function status(){try{await connect();await mongoose.connection.db!.admin().ping();return 'connected';}catch{return 'not connected';}}\nexport async function close(){await mongoose.disconnect();}\nexport function collection(name: string){if(!mongoose.connection.db)throw Error('Database unavailable');return mongoose.connection.db.collection(name);}\n`;
  }
  if(['pg','prisma'].includes(adapter)) {
    Object.assign(manifest.dependencies,dependencies(['pg']));
    Object.assign(manifest.devDependencies,dependencies(['@types/pg']));
    if(adapter==='prisma') {
      Object.assign(manifest.dependencies,dependencies(['@prisma/client','@prisma/adapter-pg']));Object.assign(manifest.devDependencies,dependencies(['prisma']));
      imports.prisma += "\nimport pg from 'pg';";
      implementation=`export const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});\n`;
      write(root,`${directory}/prisma/schema.prisma`,'generator client {\n  provider = "prisma-client"\n  output = "../generated/prisma"\n  moduleFormat = "esm"\n  importFileExtension = "js"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nmodel Note {\n  id Int @id @default(autoincrement())\n  title String\n  createdAt DateTime @default(now())\n}\n');
      write(root,`${directory}/prisma.config.ts`,"import 'dotenv/config';\nimport {defineConfig} from 'prisma/config';\nexport default defineConfig({schema:'prisma/schema.prisma',migrations:{path:'prisma/migrations'},datasource:{url:process.env.DIRECT_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/app'}});\n");
      Object.assign(manifest.scripts,{'db:generate':'prisma generate','db:migrate':'prisma migrate dev && prisma generate','db:deploy':'prisma migrate deploy','db:validate':'prisma validate'});
      if(!typed) manifest.scripts.dev='tsx watch index.js';
      if(!typed) manifest.scripts.start='tsx index.js';
    } else implementation='';
    implementation+=`export const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:2500});\npool.on('error',()=>console.error('Database connection interrupted'));\nexport async function connect(){await pool.query('SELECT 1');}\nexport async function status(){try{${adapter==='prisma'?'await prisma.$queryRaw`SELECT 1`;':'await connect();'}return 'connected';}catch{return 'not connected';}}\nexport async function close(){${adapter==='prisma'?'await prisma.$disconnect();':''}await pool.end();}\n`;
  }
  write(root,`${directory}/config/db.${extension}`,typed?imports[adapter]+'\n'+implementation:(imports[adapter]+'\n'+implementation).replaceAll('name: string','name').replaceAll('db!.','db.'));
  if(config.authentication.strategy==='session') {
    source(root,adapter==='mongoose'?'backend/repository-mongo.ts':'backend/repository-pg.ts',`${directory}/services/repository.${extension}`,typed);
  }
  if(config.database.engine!=='none') {
    const seed=adapter==='mongoose'?"await database.collection('seedExamples').updateOne({id:'development-example'},{$setOnInsert:{id:'development-example',label:'Synthetic development fixture',dataSource:'SIMULATED'}},{upsert:true});":adapter==='prisma'?"await database.prisma.note.upsert({where:{id:1},update:{},create:{id:1,title:'Synthetic development fixture'}});":"await database.pool.query('CREATE TABLE IF NOT EXISTS newapp_seed_examples (id TEXT PRIMARY KEY, label TEXT NOT NULL)');await database.pool.query('INSERT INTO newapp_seed_examples (id,label) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING',['development-example','Synthetic development fixture']);";
    write(root,`${directory}/scripts/seed.${extension}`,`import 'dotenv/config';\nimport * as database from '../config/db.js';\nconst url=process.env.DATABASE_URL || '';\nif(process.env.NODE_ENV==='production' || !['_dev','_test'].some(suffix=>new URL(url).pathname.endsWith(suffix)))throw Error('Seed requires a dedicated development/test database');\ntry{if(await database.status()!=='connected')throw Error('Database not connected');${seed}console.log('Idempotent synthetic development fixture ready. Existing records were not replaced.');}finally{await database.close();}\n`);
    manifest.scripts['db:seed']=`tsx scripts/seed.${extension}`;
    write(root,`${directory}/tests/database.integration.test.${extension}`,`import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('live dedicated test database ping',{skip:!process.env.TEST_DATABASE_URL},async()=>{const url=process.env.TEST_DATABASE_URL || '';if(!['_test','-test'].some(suffix=>new URL(url).pathname.endsWith(suffix)))throw Error('TEST_DATABASE_URL must end in _test or -test');process.env.DATABASE_URL=url;const database=await import('../config/db.js');try{assert.equal(await database.status(),'connected');}finally{await database.close();}});\n`);
  }
}
