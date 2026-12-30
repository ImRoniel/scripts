import {randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import {Router,type Request,type Response,type NextFunction} from 'express';
import {z} from 'zod';
import * as repository from '../../services/repository.js';
import settings from '../../settings.json' with {type:'json'};
import MongoStore from 'connect-mongo';

declare module 'express-session' {
  interface SessionData {userId:string;csrf:string;}
}
export function sessionMiddleware(store?:session.Store) {
  const secret=process.env.SESSION_SECRET || '';
  if(secret.length<32)throw Error('SESSION_SECRET must contain at least 32 characters; run npm run setup');
  return session({name:'newapp.sid',secret,resave:false,saveUninitialized:false,store:store || MongoStore.create({mongoUrl:process.env.DATABASE_URL,ttl:28800}),cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:8*60*60*1000}});
}
export function csrf(request:Request,response:Response,next:NextFunction) {
  if(['GET','HEAD','OPTIONS'].includes(request.method))return next();
  const origin=request.get('origin');
  if(origin && origin!==process.env.CLIENT_ORIGIN)return response.status(403).json({error:'Origin rejected'});
  const supplied=request.get('x-csrf-token') || '';
  const expected=request.session.csrf || '';
  if(!expected || Buffer.byteLength(supplied)!==Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(supplied),Buffer.from(expected)))return response.status(403).json({error:'CSRF token required'});
  next();
}
export async function authenticated(request:Request,response:Response,next:NextFunction) {
  const user=request.session.userId ? await repository.find('users',{id:request.session.userId}) : null;
  if(!user || user.status!=='active')return response.status(401).json({error:'Authentication required'});
  response.locals.user=user;
  next();
}
export function role(...roles:string[]) {
  return (_request:Request,response:Response,next:NextFunction)=>roles.includes(response.locals.user?.role)?next():response.status(403).json({error:'Role denied'});
}
const registration=z.object({email:z.email().transform(value=>value.toLowerCase()),password:z.string().min(12).max(72).refine(value=>Buffer.byteLength(value)<=72,'Password exceeds hashing limit'),fullName:z.string().min(1).max(120)}).strict();
const credentials=registration.pick({email:true,password:true});
const attempts=new Map<string,{count:number;until:number}>();
function limit(request:Request,response:Response,next:NextFunction){
  const key=request.ip || 'unknown';const now=Date.now();
  for(const [address,value] of attempts)if(value.until<now)attempts.delete(address);
  const entry=attempts.get(key) || {count:0,until:now+60000};entry.count++;attempts.set(key,entry);
  if(entry.count>20)return response.status(429).json({error:'Try again later'});next();
}
async function signIn(request:Request,userId:string) {
  await new Promise<void>((resolve,reject)=>request.session.regenerate(error=>error?reject(error):resolve()));
  request.session.userId=userId;request.session.csrf=randomBytes(32).toString('hex');
  await new Promise<void>((resolve,reject)=>request.session.save(error=>error?reject(error):resolve()));
}
export const auth=Router();
auth.get('/csrf',(request,response)=>{request.session.csrf ||= randomBytes(32).toString('hex');response.json({token:request.session.csrf});});
auth.post('/register',limit,async(request,response)=>{
  const data=registration.parse(request.body);
  if(Buffer.byteLength(data.password)>72)return response.status(422).json({error:'Password exceeds hashing limit'});
  const user={id:randomUUID(),email:data.email,fullName:data.fullName,passwordHash:await bcrypt.hash(data.password,12),role:settings.authentication.registrationRole,status:'active'};
  try{await repository.insert('users',user);}catch(error:any){if(error.code===11000 || error.code==='23505')return response.status(409).json({error:'Account already exists'});throw error;}
  await signIn(request,user.id);response.status(201).json({id:user.id,email:user.email,role:user.role,csrf:request.session.csrf});
});
auth.post('/login',limit,async(request,response)=>{
  const data=credentials.parse(request.body);const user=await repository.find('users',{email:data.email});
  if(!user || user.status!=='active' || !await bcrypt.compare(data.password,user.passwordHash))return response.status(401).json({error:'Invalid credentials'});
  await signIn(request,user.id);response.json({id:user.id,email:user.email,role:user.role,csrf:request.session.csrf});
});
auth.post('/logout',(request,response,next)=>request.session.destroy(error=>{if(error)return next(error);response.clearCookie('newapp.sid',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'});response.status(204).end();}));
auth.get('/me',authenticated,(_request,response)=>{const {id,email,fullName,role:assignedRole}=response.locals.user;response.json({id,email,fullName,role:assignedRole});});
