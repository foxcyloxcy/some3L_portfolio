import test from 'node:test';import assert from 'node:assert/strict';import {routes,connected,routeSteps} from '../src/architecture-model.mjs';
test('all simulated hops are connected',()=>{for(const route of Object.values(routes))for(let i=1;i<route.path.length;i++)assert.ok(connected(route.path[i-1],route.path[i]))});
test('failure leads to human with error event',()=>{assert.equal(routes.fallback.path.at(-1),'human');assert.ok(routeSteps(routes.fallback).some(s=>s.error))});
test('success returns to client after database',()=>{assert.ok(routes.healthy.path.includes('store'));assert.equal(routes.healthy.path.at(-1),'client')});
