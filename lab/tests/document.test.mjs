import test from 'node:test';import assert from 'node:assert/strict';import {receipts,validate,expectedTotal} from '../src/document-model.mjs';
test('consistent document validates',()=>assert.equal(validate(receipts.clean,receipts.clean.total).status,'verified'));
test('mismatched total needs review',()=>assert.deepEqual(validate(receipts.mismatch,185),{status:'review',expected:195,observed:185,variance:-10}));
test('corrected observation verifies',()=>assert.equal(validate(receipts.mismatch,expectedTotal(receipts.mismatch)).status,'verified'));
test('invalid empty, negative or infinite values are not verified',()=>{for(const n of ['',-1,Infinity,'no'])assert.equal(validate(receipts.clean,n).status,'invalid')});
