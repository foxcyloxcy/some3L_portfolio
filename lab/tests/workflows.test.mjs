import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {layoutSteps,validateWorkflow,resolveWorkflow,roles} from '../src/workflow-model.mjs';
const workflows=await Promise.all(readdirSync(new URL('../src/workflows/',import.meta.url)).filter(f=>f.endsWith('.mjs')).map(async f=>(await import('../src/workflows/'+f)).default));
const html=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
test('exactly nine distinct workflows, with no removed game',()=>{assert.equal(workflows.length,9);assert.equal(new Set(workflows.map(w=>w.id)).size,9);assert.equal(new Set(workflows.map(w=>w.cardId)).size,9);assert.ok(workflows.every(w=>w.cardId!=='7'))});
for(const w of workflows)test(w.title+' has a valid independently rendered workflow',()=>{
 assert.equal(validateWorkflow(w),w);
 const nodes=layoutSteps(w.steps);
 assert.equal(nodes.length,w.steps.length);
 assert.equal(new Set(nodes.map(n=>n.position.join(','))).size,nodes.length);
 assert.ok(nodes.every(n=>n.position.length===3&&n.position.every(Number.isFinite)&&roles.includes(n.role)&&n.color));
 assert.match(html,new RegExp('href="\\./lab/index\\.html#'+w.id+'"'));
 assert.equal(resolveWorkflow('#'+w.id,workflows),w);
});
test('all existing project listings have a matching walkthrough',()=>{const cards=[...html.matchAll(/class="card project-card" data-project="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual([...cards].sort(),workflows.map(w=>w.cardId).sort());});
test('legacy lab deep links resolve to the new walkthroughs',()=>{assert.equal(resolveWorkflow('#voice',workflows).id,'telephony');assert.equal(resolveWorkflow('#architecture',workflows).id,'telephony');assert.equal(resolveWorkflow('#document',workflows).id,'document');assert.equal(resolveWorkflow('#laundry',workflows).id,'laundry')});
test('incomplete data and unsupported node roles are rejected',()=>{assert.throws(()=>validateWorkflow({id:'broken'}));const w=workflows[0];assert.throws(()=>validateWorkflow({...w,steps:[{name:'x',role:'unknown',detail:'test'},...w.steps.slice(1)]}))});
