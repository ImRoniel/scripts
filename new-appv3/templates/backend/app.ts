import express from 'express';
import cors from 'cors';
import {randomUUID} from 'node:crypto';
import pino from 'pino';
import {ZodError} from 'zod';
import {healthRouter} from './routes/health.js';
@@IMPORTS@@

export function createApp(dbStatus:()=>Promise<string>,options:{sessionStore?:any}={}) {
  const app=express();
  const logger=pino({level:process.env.LOG_LEVEL || 'info'});
  app.disable('x-powered-by');
  if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
  if(process.env.CLIENT_ORIGIN)app.use(cors({origin:process.env.CLIENT_ORIGIN,credentials:true}));
  app.use(express.json({limit:'1mb'}));
  app.use((request,response,next)=>{response.setHeader('X-Content-Type-Options','nosniff');const id=randomUUID();response.setHeader('X-Request-Id',id);response.on('finish',()=>logger.info({requestId:id,method:request.method,status:response.statusCode},'request'));next();});
  app.use('/api/health',healthRouter(dbStatus));
  @@VERSION_HEALTH@@
  app.get('/health',(_request,response)=>response.json({status:'ok'}));
  app.get('/ready',async(_request,response)=>{const database=await dbStatus();response.status(database==='not connected'?503:200).json({status:database==='not connected'?'not ready':'ready',database});});
  @@ROUTES@@
  app.use((_request,response)=>response.status(404).json({error:'Not found'}));
  app.use((error:any,_request:express.Request,response:express.Response,next:express.NextFunction)=>{
    if(response.headersSent)return next(error);
    if(error instanceof ZodError)return response.status(422).json({error:'Validation failed',issues:error.issues.map(issue=>({path:issue.path,message:issue.message}))});
    if(error.code==='LIMIT_FILE_SIZE')return response.status(413).json({error:'File too large'});
    if(error.code?.startsWith('LIMIT_'))return response.status(422).json({error:'Invalid upload'});
    const status=Number(error.status)>=400 && Number(error.status)<500?Number(error.status):500;
    logger.error({status,errorType:error.name || 'Error'},'request failed');
    response.status(status).json({error:status===500?'Internal server error':'Invalid request'});
  });
  return app;
}
