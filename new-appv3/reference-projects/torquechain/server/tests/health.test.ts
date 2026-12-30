import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {createApp} from '../app.js';
import session from 'express-session';
process.env.SESSION_SECRET='unit-test-only-secret-at-least-32-characters';
test('health JSON, readiness, malformed input and missing route (unit fixtures)',async()=>{const app=createApp(async()=> 'none',{sessionStore:new session.MemoryStore()});const health=await request(app).get('/api/health');assert.deepEqual(health.body,{status:'ok',database:'none'});assert.equal((await request(app).get('/ready')).status,200);assert.equal((await request(app).get('/api/missing')).status,404);assert.equal((await request(app).post('/missing').set('Content-Type','application/json').send('{')).status,400);});
