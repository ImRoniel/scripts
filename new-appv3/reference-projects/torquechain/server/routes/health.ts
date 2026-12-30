import {Router} from 'express';
import {getHealth} from '../controllers/healthController.js';
export function healthRouter(dbStatus:()=>Promise<string>){const router=Router();router.get('/',(request,response)=>getHealth(request,response,dbStatus));return router;}
