import React,{useState} from 'react';
import {voiceScenarios} from './voice-model.mjs';
import {useRunner,RunnerControls,FlowSteps,DetailPanel,EventLog,ResultStrip} from './shared.jsx';

function VoiceRun({scenario}){
 const {steps,outcome,kind,summary}=voiceScenarios[scenario];
 const runner=useRunner(steps.length);
 return <>
   <section className="panel">
     <div className="panel-heading"><div><h3>Call pipeline</h3><p className="muted small">Click a stage to inspect its data, or run the entire call.</p></div><span className="status">{runner.index<0?'Ready':runner.complete?'Finished':'In progress'}</span></div>
     <div className={'voice-signal '+(runner.playing?'playing':'')} aria-hidden="true">{Array.from({length:23},(_,i)=><i key={i} style={{'--h':(10+((i*17+3)%33))+'px','--delay':(i%7)*-0.13+'s'}}/>)}<span>VOICE SESSION</span></div>
     <FlowSteps steps={steps} runner={runner}/><RunnerControls runner={runner} label="Run call"/>
   </section>
   <ResultStrip label="Call outcome" value={runner.complete?outcome:'Awaiting result'} description={runner.complete?summary:'The result will appear after the final stage.'} kind={runner.complete?kind:''}/>
   <div className="detail-grid"><DetailPanel step={steps[runner.index]}/><EventLog steps={steps} index={runner.index}/></div>
   <section className="panel"><h3>Conversation preview</h3><div className="chat-preview">{runner.index>=1?<div><small>Caller</small><p>{typeof steps[1].input==='string'?steps[1].input:'Booking request'}</p></div>:<p className="muted">Caller transcript will appear here.</p>}{runner.complete&&<div><small>{scenario==='handoff'?'System':'AI agent'}</small><p>{typeof steps.at(-1).output==='string'?steps.at(-1).output:'Your call has been transferred to the service team.'}</p></div>}</div></section>
 </>;
}
export default function VoiceLab(){
 const [scenario,setScenario]=useState('success');
 return <><div className="scenario-bar"><label htmlFor="voice-scenario">Call scenario</label><select id="voice-scenario" value={scenario} onChange={e=>setScenario(e.target.value)}>{Object.entries(voiceScenarios).map(([key,s])=><option key={key} value={key}>{s.label}</option>)}</select></div><VoiceRun key={scenario} scenario={scenario}/></>;
}
