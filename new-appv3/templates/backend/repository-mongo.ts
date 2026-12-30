import {collection,connect} from '../config/db.js';

export type RecordData = {id:string; [key:string]:any};
export async function initialize() {
  await connect();
  await collection('users').createIndex({email:1},{unique:true});
  await collection('grants').createIndex({resourceId:1,userId:1},{unique:true});
  for(const name of ['users','resources','documents','grants','auditLogs']) await collection(name).createIndex({id:1},{unique:true});
}
export async function find(name:string,query:Record<string,unknown>) {
  return await collection(name).findOne(query,{projection:{_id:0}}) as RecordData | null;
}
export async function list(name:string,query:Record<string,unknown>={}) {
  return await collection(name).find(query,{projection:{_id:0}}).limit(100).toArray() as unknown as RecordData[];
}
export async function insert(name:string,record:RecordData) {await collection(name).insertOne({...record});return record;}
export async function update(name:string,id:string,changes:Record<string,unknown>) {await collection(name).updateOne({id},{$set:changes});}
