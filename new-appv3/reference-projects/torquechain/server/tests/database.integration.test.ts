import test from 'node:test';
import assert from 'node:assert/strict';
test('live dedicated test database ping',{skip:!process.env.TEST_DATABASE_URL},async()=>{const url=process.env.TEST_DATABASE_URL || '';if(!['_test','-test'].some(suffix=>new URL(url).pathname.endsWith(suffix)))throw Error('TEST_DATABASE_URL must end in _test or -test');process.env.DATABASE_URL=url;const database=await import('../config/db.js');try{assert.equal(await database.status(),'connected');}finally{await database.close();}});
