import mongoose from 'mongoose';
export async function connect(){if(mongoose.connection.readyState!==1)await mongoose.connect(process.env.DATABASE_URL || '',{serverSelectionTimeoutMS:2500});}
export async function status(){try{await connect();await mongoose.connection.db!.admin().ping();return 'connected';}catch{return 'not connected';}}
export async function close(){await mongoose.disconnect();}
export function collection(name: string){if(!mongoose.connection.db)throw Error('Database unavailable');return mongoose.connection.db.collection(name);}
