import express from 'express';
import cors from 'cors';
import {randomUUID} from 'node:crypto';
import pino from 'pino';
import {ZodError} from 'zod';
import {healthRouter} from './routes/health.js';
import {sessionMiddleware,csrf,auth,authenticated,role} from './modules/authentication/auth.js';
import {resources} from './modules/resources/resources.js';
import * as repository from './services/repository.js';
import {analyze} from './services/ai.js';
import {documents} from './modules/documents/documents.js';
import {storageProvider} from './services/storage.js';
import PDFDocument from 'pdfkit';


export function createApp(dbStatus:()=>Promise<string>,options:{sessionStore?:any}={}) {
  const app=express();
  const logger=pino({level:process.env.LOG_LEVEL || 'info'});
  app.disable('x-powered-by');
  if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
  if(process.env.CLIENT_ORIGIN)app.use(cors({origin:process.env.CLIENT_ORIGIN,credentials:true}));
  app.use(express.json({limit:'1mb'}));
  app.use((request,response,next)=>{response.setHeader('X-Content-Type-Options','nosniff');const id=randomUUID();response.setHeader('X-Request-Id',id);response.on('finish',()=>logger.info({requestId:id,method:request.method,status:response.statusCode},'request'));next();});
  app.use('/api/health',healthRouter(dbStatus));
  app.use('/api/v1/health',healthRouter(dbStatus));
  app.get('/health',(_request,response)=>response.json({status:'ok'}));
  app.get('/ready',async(_request,response)=>{const database=await dbStatus();response.status(database==='not connected'?503:200).json({status:database==='not connected'?'not ready':'ready',database});});
  app.use(sessionMiddleware(options.sessionStore));app.use(csrf);app.use('/api/v1/auth',auth);app.use('/api/v1/resources',resources);
app.get('/api/v1/admin/users',authenticated,role('ADMIN'),async(_request,response)=>response.json((await repository.list('users')).map(({id,email,role:assignedRole})=>({id,email,role:assignedRole}))));
app.post('/api/v1/analysis',authenticated,async(request,response)=>{const result=await analyze(request.body);response.status(result.status==='UNAVAILABLE'?503:result.status==='REJECTED'?422:200).json(result);});
app.use('/api/v1',documents);app.get('/api/v1/storage/status',authenticated,async(_request,response)=>{try{response.json({status:await storageProvider().status()});}catch{response.status(503).json({status:'UNCONFIGURED'});}});
app.get('/api/v1/reports/example',authenticated,(_request,response)=>{response.type('application/pdf');response.set('Content-Disposition','attachment; filename="example.pdf"');const document=new PDFDocument();document.pipe(response);document.fontSize(18).text('Development report foundation');document.fontSize(12).text('Synthetic demonstration. Domain reports require authorized source records and capstone implementation.');document.end();});
app.get('/api/v1/openapi.json',(_request,response)=>response.json({"openapi":"3.1.0","info":{"title":"torquechain API foundation","version":"0.1.0"},"paths":{"/api/health":{"get":{"responses":{"200":{"description":"API and database status"}}}},"/ready":{"get":{"responses":{"200":{"description":"Ready"},"503":{"description":"Database unavailable"}}}}}}));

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
