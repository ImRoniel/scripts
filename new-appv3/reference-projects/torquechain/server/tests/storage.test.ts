import test from 'node:test';
import assert from 'node:assert/strict';
import {validFile} from '../modules/documents/documents.js';
test('validates document contents as well as declared type',()=>{assert.equal(validFile(Buffer.from('hello'),'text/plain'),true);assert.equal(validFile(Buffer.from('not a PDF'),'application/pdf'),false);assert.equal(validFile(Buffer.from([0,1]),'text/plain'),false);});
