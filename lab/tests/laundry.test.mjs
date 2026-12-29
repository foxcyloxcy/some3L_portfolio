import test from 'node:test';import assert from 'node:assert/strict';import {createSale,totals,reconcile} from '../src/laundry-model.mjs';
test('promo full-service records both cycles and 188 pesos',()=>{const {sale}=createSale([],'full',1,'promo');assert.deepEqual(totals([sale]),{revenue:188,washes:1,dries:1,loads:1})});
test('regular dry-only uses no detergent or fabcon',()=>{const {sale}=createSale([],'dry',2,'regular');assert.deepEqual(totals([sale]),{revenue:238,washes:0,dries:2,loads:2})});
test('stock guard rejects overselling wash doses and invalid quantity',()=>{const {sale}=createSale([],'wash',20,'promo');assert.ok(createSale([sale],'full',1,'promo').error);assert.ok(createSale([],'full',1.5,'promo').error)});
test('reconcile inferred consumption and variance',()=>{assert.equal(reconcile(1,null).status,'balanced');assert.equal(reconcile(1,18).status,'underlogged');assert.equal(reconcile(1,20).status,'overlogged');assert.equal(reconcile(1,'').status,'invalid')});
