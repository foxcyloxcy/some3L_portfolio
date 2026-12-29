import {node as n,hop as h} from '../workflow-model.mjs';
export default {
 id:'telephony',cardId:'3',order:0,title:'AI Telephony & Real-Time Systems',short:'AI Telephony',
 summary:'See a caller’s request travel through the AI agent, business tools and back — or branch to a human when automation cannot finish.',
 note:'Illustrative communications architecture and synthetic call data; not an employer’s internal system.',
 nodes:[
  n('client','Visitor','person',-3.1,0,'Caller','The person calling a business. A response must travel back to them.','Caller'),
  n('ingress','Gateway','gateway',-1.55,0,'Voice ingress','Receives the call, establishes the media session and routes the conversation.'),
  n('agent','AI Agent','ai',0,0,'Speech + orchestration','Uses speech recognition, context and tool selection to coordinate a reply or handoff.'),
  n('tools','Tool API','process',1.6,-1.4,'Service adapter','Calls a bounded business service instead of letting the model invent information.'),
  n('store','Database','data',3.2,-1.4,'Persistence','Holds authoritative business information, such as booking availability.'),
  n('human','Human queue','output',1.6,1.4,'Escalation','Receives a handoff with the caller’s context when the AI cannot complete the request.','Human')
 ],
 edges:[['client','ingress'],['ingress','agent'],['agent','tools'],['tools','store'],['agent','human']],
 routes:[
 {id:'healthy',label:'Successful request',result:'The caller hears a verified booking option, not an invented answer.',hops:[
 h('client','call.started','A caller asks whether a 2 PM appointment is available.','“Is 2 PM available?”'),
 h('ingress','session.connected','The gateway connects the live conversation to an agent.','Demo session • connected'),
 h('agent','intent.detected','Speech is interpreted as an availability request; the agent elects to use a tool.','intent: check_availability'),
 h('tools','availability.requested','The adapter submits a structured query.','time: 14:00'),
 h('store','availability.found','The authoritative store returns an available slot.','available: true'),
 h('tools','tool.result','The adapter sends the result back to the agent.','14:00 • available'),
 h('agent','reply.generated','The agent turns the verified result into a natural answer.','“Yes, 2 PM is available.”'),
 h('ingress','audio.returned','The reply is delivered as audio through the existing session.','Response audio'),
 h('client','caller.hears_reply','The caller receives the answer.','Availability confirmed')
 ]},
 {id:'fallback',label:'Tool failure → human',result:'The caller is transferred with the original context rather than given an unreliable answer.',hops:[
 h('client','call.started','A caller requests availability.','“Is 2 PM available?”'),
 h('ingress','session.connected','The live conversation is routed to the agent.','Demo session • connected'),
 h('agent','intent.detected','The agent invokes the booking tool.','intent: check_availability'),
 h('tools','tool.timeout','The service cannot return authoritative information.','timeout • no result','warning'),
 h('agent','handoff.selected','The agent chooses escalation instead of guessing.','reason: tool unavailable','warning'),
 h('human','handoff.queued','The team receives the request and failure reason.','Caller context + requested time','warning')
 ]}
 ]
};
