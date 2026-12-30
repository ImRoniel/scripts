import 'dotenv/config';
import {z} from 'zod';
import {createApp} from './app.js';
import {status,close} from './config/db.js';
import {initialize} from './services/repository.js';

const environment=z.object({PORT:z.coerce.number().int().min(1024).max(65535).default(5000),HOST:z.string().default('127.0.0.1')}).parse(process.env);
await initialize();
const server=createApp(status).listen(environment.PORT,environment.HOST,()=>console.log(`API on http://${environment.HOST}:${environment.PORT}`));
server.on('error',error=>{console.error(error.message);void close().finally(()=>process.exit(1));});
let closing=false;
function shutdown(){if(closing)return;closing=true;const timeout=setTimeout(()=>{server.closeAllConnections();void close().finally(()=>process.exit(1));},10000);timeout.unref();server.close(()=>{void close().finally(()=>{clearTimeout(timeout);process.exit(0);});});server.closeIdleConnections();}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
