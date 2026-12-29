const step=(name,tech,description,input,output,event,error=false)=>({name,tech,description,input,output,event,error});
const prefix=[
 step('Incoming call','SIP / media','An inbound call is accepted and a session is created.',{from:'Demo caller',channel:'voice'},{session:'demo-001',state:'connected'},'call.connected'),
 step('Speech to text','Streaming ASR','The example utterance becomes a transcript. No microphone or live transcription is used.','Can I book a service tomorrow at 10?',{text:'Can I book a service tomorrow at 10?'},'transcript.final'),
 step('Intent & context','LLM orchestration','The agent resolves the request into a structured booking intent.',{text:'Can I book a service tomorrow at 10?'},{intent:'book_service',date:'tomorrow',time:'10:00'},'intent.resolved')
];
export const voiceScenarios={
 success:{label:'Successful booking',steps:[...prefix,
 step('Check & book','Tool call','The booking service returns a confirmed slot.',{tool:'book_service',slot:'tomorrow 10:00'},{status:'confirmed',reference:'DEMO-102'},'tool.completed'),
 step('Respond','Text to speech','The agent confirms only the returned booking result.',{status:'confirmed'},'Your service is booked for tomorrow at 10. Reference DEMO-102.','call.responded')],outcome:'Booking confirmed',kind:'success',summary:'Confirmation follows a successful tool response; the agent does not invent availability.'},
 timeout:{label:'API timeout',steps:[...prefix,
 step('Tool timeout','Tool call','The booking service fails to respond before its deadline.',{tool:'book_service',timeoutMs:3000},{status:'timeout',booking:'unconfirmed'},'tool.timeout',true),
 step('Safe fallback','Text to speech','The agent avoids confirming an uncertain transaction.',{status:'timeout'},'I couldn’t verify your booking. I can pass this to our team.','fallback.responded')],outcome:'Booking unconfirmed',kind:'warning',summary:'An uncertain transaction is never reported as successful.'},
 handoff:{label:'Human handoff',steps:[...prefix,
 step('Escalation','Routing policy','The caller requests a person; the session context is passed to the representative.',{reason:'human_requested'},{queue:'service-team',context:'booking request'},'handoff.requested'),
 step('Transfer','Human agent','The human receives the caller and context in this simulated route.',{queue:'service-team'},{status:'transferred',contextPreserved:true},'handoff.completed')],outcome:'Transferred to human',kind:'success',summary:'The representative receives context instead of asking the caller to start again.'}
};
