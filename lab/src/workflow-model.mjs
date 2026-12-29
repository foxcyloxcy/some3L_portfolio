// The shared renderer only needs a small, ordered set of human-readable steps.
export const palette={person:'#d6a36f',gateway:'#89b7dc',ai:'#b99be4',data:'#79c5ac',process:'#e0b06a',output:'#e29fa9',document:'#9cabdb',review:'#e4bd72'};
export const roles=Object.keys(palette);
const gridPositions=[[-2.8,0,-1.5],[0,0,-1.5],[2.8,0,-1.5],[2.8,0,1.5],[0,0,1.5],[-2.8,0,1.5]];
export function layoutSteps(steps){
 return steps.map((step,index)=>({...step,id:String(index),position:gridPositions[index],color:palette[step.role]}));
}
export function validateWorkflow(item){
 if(!item?.id||!item.cardId||!item.title||!item.summary||!item.note||!item.result||!Number.isInteger(item.order))throw new Error('Incomplete workflow metadata');
 if(!Array.isArray(item.steps)||item.steps.length<3||item.steps.length>6)throw new Error('Workflows must contain 3–6 steps');
 if(item.steps.some(s=>!s.name||!s.detail||!roles.includes(s.role)))throw new Error('Each step needs a known visual role, name and explanation');
 return item;
}
export function resolveWorkflow(hash,workflows){
 const key=hash.replace(/^#/,'');
 const aliases={voice:'telephony',architecture:'telephony','0':'document','1':'elements','2':'affiliation','3':'telephony','4':'reloved','5':'talentsage','6':'audio'};
 return workflows.find(w=>w.id===(aliases[key]||key))||workflows[0];
}
