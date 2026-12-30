import test from 'node:test';
import assert from 'node:assert/strict';
import {permits} from '../modules/resources/resources.js';
test('resource grants never expand a role and revocation takes effect',()=>{const resource={ownerId:'owner'};assert.equal(permits({id:'owner',role:'OWNER'},resource,null,'read'),true);assert.equal(permits({id:'admin',role:'ADMIN'},resource,{status:'active',permissions:['read']},'read'),false);assert.equal(permits({id:'stranger',role:'MECHANIC'},resource,null,'read'),false);assert.equal(permits({id:'mechanic',role:'MECHANIC'},resource,{status:'revoked',permissions:['read']},'read'),false);assert.equal(permits({id:'mechanic',role:'MECHANIC'},resource,{status:'active',permissions:['analyze']},'analyze'),false);});
