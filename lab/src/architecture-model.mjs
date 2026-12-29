export const nodes=[
 {id:'client',name:'Visitor',tech:'Client',position:[-3.1,0,0],color:'#b68d60',description:'Starts a request and receives its final response.'},
 {id:'ingress',name:'Gateway',tech:'Ingress / auth',position:[-1.55,0,0],color:'#8ca9c9',description:'Authenticates the request and routes it to the orchestration layer.'},
 {id:'agent',name:'AI Agent',tech:'Orchestration',position:[0,0,0],color:'#b99bdb',description:'Maintains context, selects a tool and applies fallback policy.'},
 {id:'tools',name:'Tool API',tech:'Service adapter',position:[1.6,0,-1.4],color:'#d9ac68',description:'Performs the requested business operation through a bounded API call.'},
 {id:'store',name:'Database',tech:'Persistence',position:[3.2,0,-1.4],color:'#73bda2',description:'Stores transactional state; returns an authoritative result.'},
 {id:'human',name:'Human queue',tech:'Escalation',position:[1.6,0,1.4],color:'#d59b9d',description:'Receives the request and context when automation cannot safely complete it.'}
];
export const edges=[['client','ingress'],['ingress','agent'],['agent','tools'],['tools','store'],['agent','human']];
export const routes={
 healthy:{label:'Successful request',path:['client','ingress','agent','tools','store','tools','agent','ingress','client'],description:'The tool returns authoritative data through the gateway to the visitor.'},
 fallback:{label:'Tool failure → human',path:['client','ingress','agent','tools','agent','human'],description:'The tool error returns to the agent, which transfers the context to a human queue.'}
};
export const getNode=id=>nodes.find(n=>n.id===id);
export const connected=(a,b)=>edges.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
export function routeSteps(route){
 return route.path.map((id,i)=>{const node=getNode(id);const from=getNode(route.path[i-1]);const fallback=route===routes.fallback&&i===3;return {...node,id:id+'-'+i,name:node.name,description:fallback?'The tool cannot complete the operation; the failure returns to the agent.':node.description,input:{from:from?.name||'Visitor',request:'demo-001'},output:{service:node.id,state:fallback?'timeout':id==='human'?'queued':'processed'},event:fallback?'tool.timeout':node.id+'.processed',error:fallback}});
}
