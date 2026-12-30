import {pool} from '../config/db.js';

export type RecordData = {id:string; [key:string]:any};
export async function initialize() {
  await pool.query('CREATE TABLE IF NOT EXISTS newapp_records (collection text NOT NULL, id text NOT NULL, data jsonb NOT NULL, PRIMARY KEY(collection,id))');
  await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS newapp_user_email ON newapp_records ((data->>'email')) WHERE collection='users'");
  await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS newapp_resource_grant ON newapp_records ((data->>'resourceId'),(data->>'userId')) WHERE collection='grants'");
}
export async function find(name:string,query:Record<string,unknown>) {return (await list(name,query))[0] || null;}
export async function list(name:string,query:Record<string,unknown>={}) {
  const result=await pool.query('SELECT data FROM newapp_records WHERE collection=$1 AND data @> $2::jsonb LIMIT 100',[name,JSON.stringify(query)]);
  return result.rows.map(row=>row.data) as RecordData[];
}
export async function insert(name:string,record:RecordData) {await pool.query('INSERT INTO newapp_records(collection,id,data) VALUES($1,$2,$3)',[name,record.id,JSON.stringify(record)]);return record;}
export async function update(name:string,id:string,changes:Record<string,unknown>) {await pool.query('UPDATE newapp_records SET data=data || $3::jsonb WHERE collection=$1 AND id=$2',[name,id,JSON.stringify(changes)]);}
