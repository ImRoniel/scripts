import {createHash,randomUUID} from 'node:crypto';
import {Router} from 'express';
import multer from 'multer';
import {z} from 'zod';
import {authenticated} from '../authentication/auth.js';
import {resourceAccess} from '../resources/resources.js';
import {storageProvider} from '../../services/storage.js';
import * as repository from '../../services/repository.js';
import settings from '../../settings.json' with {type:'json'};
import {registerDocument,verifyDocument} from '../../services/blockchain.js';

const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:settings.storage.maxUploadBytes,files:1,fields:2}});
export function validFile(buffer:Buffer,mime:string) {
  if(mime==='application/pdf')return buffer.subarray(0,5).toString()==='%PDF-';
  if(['text/plain','text/csv'].includes(mime))return !buffer.includes(0) && !buffer.toString('utf8').includes('\ufffd');
  return false;
}
export const documents=Router();
documents.use(['/resources/:resourceId/documents','/documents/:documentId'],authenticated);
documents.post('/resources/:resourceId/documents',resourceAccess('upload'),upload.single('file'),async(request,response)=>{
  if(!request.file || !validFile(request.file.buffer,request.file.mimetype))return response.status(422).json({error:'Only valid PDF, UTF-8 text and CSV documents are allowed'});
  const previousId=request.body.previousDocumentId;
  if(previousId){if(!settings.storage.versioning)return response.status(422).json({error:'Versioning disabled'});const previous=await repository.find('documents',{id:z.uuid().parse(previousId),resourceId:response.locals.resource.id});if(!previous)return response.status(422).json({error:'Invalid predecessor'});}
  const id=randomUUID();const provider=storageProvider();
  const sha256Hash=settings.storage.hashing?createHash('sha256').update(request.file.buffer).digest('hex'):null;
  await provider.put(id,request.file.buffer,request.file.mimetype);
  const record={id,resourceId:response.locals.resource.id,uploadedBy:response.locals.user.id,storagePath:id,provider:provider.name,mimeType:request.file.mimetype,fileSize:request.file.size,sha256Hash,documentKey:'0x'+id.replaceAll('-','').padEnd(64,'0'),previousDocumentId:previousId || null,registrationStatus:'UNREGISTERED'};
  await repository.insert('documents',record);response.status(201).json(record);
});
documents.use('/documents/:documentId',async(request,response,next)=>{const document=await repository.find('documents',{id:String(request.params.documentId)});if(!document)return response.status(404).json({error:'Document not found'});response.locals.document=document;return resourceAccess('read',()=>document.resourceId)(request,response,next);});
documents.get('/documents/:documentId/download',async(_request,response)=>{
  const record=response.locals.document;const provider=storageProvider();if(record.provider!==provider.name)return response.status(503).json({error:'Original storage provider is unavailable'});
  response.set({'Content-Type':record.mimeType,'Content-Disposition':`attachment; filename="${record.id}"`,'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}).send(await provider.get(record.storagePath));
});
documents.post('/documents/:documentId/register',resourceAccess('upload',(_request,response)=>response.locals.document.resourceId),async(_request,response)=>{const record=response.locals.document;const result=await registerDocument(record.documentKey,record.sha256Hash,async(hash)=>{await repository.update('documents',record.id,{transactionHash:hash,registrationStatus:'PENDING'});});await repository.update('documents',record.id,{...result,registrationStatus:result.status});response.json(result);});
documents.post('/documents/:documentId/verify',upload.single('file'),async(request,response)=>{const record=response.locals.document;const buffer=request.file?.buffer || await storageProvider().get(record.storagePath);const hash=createHash('sha256').update(buffer).digest('hex');const result=await verifyDocument(record.documentKey,hash,record.transactionHash);await repository.insert('auditLogs',{id:randomUUID(),action:'document.verify',actorId:response.locals.user.id,documentId:record.id,outcome:result.status,occurredAt:new Date().toISOString()});response.json(result);});
