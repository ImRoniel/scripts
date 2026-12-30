import {randomUUID} from 'node:crypto';
import {Router,type Request,type Response,type NextFunction} from 'express';
import {z} from 'zod';
import {authenticated,role} from '../authentication/auth.js';
import * as repository from '../../services/repository.js';
import settings from '../../settings.json' with {type:'json'};

export function permits(user:any,resource:any,grant:any,operation:string) {
  if(!user || !resource)return false;
  if(user.id===resource.ownerId)return user.role!=='ADMIN';
  if(settings.authentication.authorization!=='grants')return false;
  const allowed=user.role==='TUNER'?['read','upload','analyze']:user.role==='MECHANIC'?['read','upload']:user.role==='ADMIN'?[]:['read'];
  return allowed.includes(operation) && grant?.status==='active' && grant.permissions.includes(operation) && (!grant.expiresAt || Date.parse(grant.expiresAt)>Date.now());
}
export function resourceAccess(operation:string,idFrom:(request:Request,response:Response)=>string=(request)=>String(request.params.resourceId)) {
  return async(request:Request,response:Response,next:NextFunction)=>{
    const resource=await repository.find('resources',{id:idFrom(request,response)});
    const user=response.locals.user;
    const grant=resource && await repository.find('grants',{resourceId:resource.id,userId:user.id});
    if(!permits(user,resource,grant,operation))return response.status(403).json({error:'Resource access denied'});
    response.locals.resource=resource;next();
  };
}
export const resources=Router();
resources.use(authenticated);
resources.post('/',role(...settings.authentication.roles.filter(value=>value!=='ADMIN')),async(request,response)=>{
  const data=z.object({name:z.string().min(1).max(120)}).strict().parse(request.body);
  const record=await repository.insert('resources',{id:randomUUID(),ownerId:response.locals.user.id,...data});response.status(201).json(record);
});
resources.get('/:resourceId',resourceAccess('read'),(_request,response)=>response.json(response.locals.resource));
resources.post('/:resourceId/grants',resourceAccess('read'),async(request,response)=>{
  if(response.locals.resource.ownerId!==response.locals.user.id)return response.status(403).json({error:'Owner required'});
  if(settings.authentication.authorization!=='grants')return response.status(403).json({error:'Resource grants not enabled'});
  const data=z.object({userId:z.uuid(),permissions:z.array(z.enum(['read','upload','analyze'])).min(1),expiresAt:z.iso.datetime().optional()}).strict().parse(request.body);
  if(!await repository.find('users',{id:data.userId}))return response.status(404).json({error:'User not found'});
  const existing=await repository.find('grants',{resourceId:response.locals.resource.id,userId:data.userId});
  const changes={...data,status:'active'};
  if(existing)await repository.update('grants',existing.id,changes);else await repository.insert('grants',{id:randomUUID(),resourceId:response.locals.resource.id,...changes});
  response.status(201).json({status:'active'});
});
resources.delete('/:resourceId/grants/:userId',resourceAccess('read'),async(request,response)=>{
  if(response.locals.resource.ownerId!==response.locals.user.id)return response.status(403).json({error:'Owner required'});
  const grant=await repository.find('grants',{resourceId:response.locals.resource.id,userId:String(request.params.userId)});
  if(grant)await repository.update('grants',grant.id,{status:'revoked'});response.status(204).end();
});
