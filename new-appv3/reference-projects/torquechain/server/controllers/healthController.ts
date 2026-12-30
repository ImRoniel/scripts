import type {Request,Response} from 'express';
export async function getHealth(_request:Request,response:Response,dbStatus:()=>Promise<string>){response.json({status:'ok',database:await dbStatus()});}
