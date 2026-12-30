import path from 'node:path';
import {dimensions} from '../core/config.mjs';
import {home,readJSON} from '../core/util.mjs';
const registry=readJSON(path.join(home,'registry/technologies.json'));
const subsets=values=>Array.from({length:2**values.length},(_,mask)=>values.filter((_value,index)=>mask & (1<<index)));
export const technologyAxes=[...Object.entries(dimensions).filter(([key])=>key!=='database.adapter'),['database.adapter',['auto','prisma']],...registry.booleanDimensions.map(key=>[key,[false,true]]),['backend.openapi',[false,true]],['ai.demonstrations',subsets(['classification','regression','clustering','anomaly','baseline'])],['deployment',subsets(['vercel','api','ai','atlas','supabase'])]];
export const totalAssignments=technologyAxes.reduce((total,[,values])=>total*BigInt(values.length),1n);
