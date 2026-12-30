import 'dotenv/config';
import * as database from '../config/db.js';
const url=process.env.DATABASE_URL || '';
if(process.env.NODE_ENV==='production' || !['_dev','_test'].some(suffix=>new URL(url).pathname.endsWith(suffix)))throw Error('Seed requires a dedicated development/test database');
try{if(await database.status()!=='connected')throw Error('Database not connected');await database.collection('seedExamples').updateOne({id:'development-example'},{$setOnInsert:{id:'development-example',label:'Synthetic development fixture',dataSource:'SIMULATED'}},{upsert:true});console.log('Idempotent synthetic development fixture ready. Existing records were not replaced.');}finally{await database.close();}
