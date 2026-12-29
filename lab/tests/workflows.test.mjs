import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {validateWorkflow,resolveWorkflow,edgeKey} from '../src/workflow-model.mjs';
const workflows=await Promise.all(readdirSync(new URL('../src/workflows/',import.meta.url)).filter(f=>f.endsWith('.mjs')).map(async f=>(await import('../src/workflows/'+f)).default));
const html=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
test('exactly nine independent architectures; no removed game',()=>{assert.equal(workflows.length,9);assert.equal(new Set(workflows.map(w=>w.id)).size,9);assert.equal(new Set(workflows.map(w=>w.cardId)).size,9);assert.ok(workflows.every(w=>w.cardId!=='7'))});
for(const w of workflows)test(w.title+' has connected, divergent scenarios with sample data',()=>{
 assert.equal(validateWorkflow(w),w);
 const edges=new Set(w.edges.map(e=>edgeKey(...e)));
 for(const r of w.routes)for(let i=1;i<r.hops.length;i++)assert.ok(edges.has(edgeKey(r.hops[i-1].node,r.hops[i].node)));
 assert.ok(w.routes.some(r=>r.hops.some(h=>h.status==='warning')));
 assert.ok(w.routes.some(r=>r.hops.length!==w.routes[0].hops.length)||new Set(w.routes.map(r=>r.hops.at(-1).node)).size>1);
 assert.match(html,new RegExp('href="\\./lab/index\\.html#'+w.id+'"'));
 assert.equal(resolveWorkflow('#'+w.id,workflows),w);
});
test('telephony preserves the original service graph and bidirectional routes',()=>{
 const w=workflows.find(w=>w.id==='telephony');
 assert.deepEqual(w.nodes.map(n=>[n.id,n.position]),[['client',[-3.1,0,0]],['ingress',[-1.55,0,0]],['agent',[0,0,0]],['tools',[1.6,0,-1.4]],['store',[3.2,0,-1.4]],['human',[1.6,0,1.4]]]);
 assert.deepEqual(w.routes[0].hops.map(h=>h.node),['client','ingress','agent','tools','store','tools','agent','ingress','client']);
 assert.deepEqual(w.routes[1].hops.map(h=>h.node),['client','ingress','agent','tools','agent','human']);
});
test('all cards have a matching graph and legacy links work',()=>{const cards=[...html.matchAll(/class="card project-card" data-project="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(cards.sort(),workflows.map(w=>w.cardId).sort());for(const alias of ['#voice','#architecture'])assert.equal(resolveWorkflow(alias,workflows).id,'telephony')});
test('invalid or disconnected graphs cannot render',()=>{const w=workflows[0];assert.throws(()=>validateWorkflow({id:'broken'}));assert.throws(()=>validateWorkflow({...w,edges:w.edges.slice(1)}));assert.throws(()=>validateWorkflow({...w,routes:[w.routes[0],w.routes[0]]}))});
