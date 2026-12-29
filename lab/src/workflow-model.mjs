// Explicit service graphs and sample event routes, never a generated sequence of steps.
export const palette={person:'#b68d60',gateway:'#8ca9c9',ai:'#b99bdb',data:'#73bda2',process:'#d9ac68',output:'#d59b9d',document:'#9cabdb',review:'#e4bd72'};
export const roles=Object.keys(palette);
export const node=(id,name,role,x,z,tech,detail,short=name)=>({id,name,short,role,position:[x,0,z],tech,detail,color:palette[role]});
export const hop=(node,event,detail,data,status='ok')=>({node,event,detail,data,status});
export const getNode=(w,id)=>w.nodes.find(n=>n.id===id);
export const edgeKey=(a,b)=>[a,b].sort().join('|');
export function validateWorkflow(w){
 if(!w?.id||!w.cardId||!w.title||!w.summary||!w.note||!Number.isInteger(w.order))throw Error('Incomplete workflow metadata');
 if(!Array.isArray(w.nodes)||w.nodes.length<5)throw Error('Missing service graph: '+w.id);
 const ids=new Set(w.nodes.map(n=>n.id));
 if(ids.size!==w.nodes.length||new Set(w.nodes.map(n=>n.position.join(','))).size!==ids.size||w.nodes.some(n=>!n.name||!n.detail||!n.tech||!roles.includes(n.role)||!n.position.every(Number.isFinite)))throw Error('Invalid services: '+w.id);
 const edges=new Set(w.edges.map(([a,b])=>{if(!ids.has(a)||!ids.has(b)||a===b)throw Error('Invalid edge');return edgeKey(a,b)}));
 if(edges.size!==w.edges.length||!w.nodes.some(n=>w.edges.filter(e=>e.includes(n.id)).length>=3))throw Error('Graph must branch');
 if(w.routes.length<2||new Set(w.routes.map(r=>r.id)).size!==w.routes.length)throw Error('Missing routes');
 for(const route of w.routes){
  if(!route.label||!route.result||route.hops.length<3)throw Error('Incomplete route');
  route.hops.forEach((h,i)=>{if(!ids.has(h.node)||!h.event||!h.detail||!h.data||!['ok','warning'].includes(h.status)||i>0&&!edges.has(edgeKey(route.hops[i-1].node,h.node)))throw Error('Disconnected or invalid event: '+w.id+' '+h.event)});
 }
 if(new Set(w.routes.map(r=>r.hops.map(h=>h.node).join(','))).size<2)throw Error('Routes must differ');
 return w;
}
export function resolveWorkflow(hash,workflows){
 const key=hash.replace(/^#/,'');const aliases={voice:'telephony',architecture:'telephony','0':'document','1':'elements','2':'affiliation','3':'telephony','4':'reloved','5':'talentsage','6':'audio'};
 return workflows.find(w=>w.id===(aliases[key]||key))||workflows[0];
}
