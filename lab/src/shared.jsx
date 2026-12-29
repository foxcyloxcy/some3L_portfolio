import React,{useEffect,useReducer} from 'react';

const initial={index:-1,playing:false};
function reducer(state,action){
  const last=action.length-1;
  switch(action.type){
    case 'reset':return initial;
    case 'seek':return {index:Math.max(-1,Math.min(last,action.index)),playing:false};
    case 'pause':return {...state,playing:false};
    case 'play':return last<0?initial:{index:state.index>=last?0:Math.max(0,state.index),playing:last>0};
    case 'next':case 'tick':{
      const index=Math.min(last,state.index+1);
      return {index,playing:action.type==='tick'&&index<last};
    }
    default:return state;
  }
}
export function useRunner(length,interval=1150){
  const [state,dispatch]=useReducer(reducer,initial);
  useEffect(()=>{if(!state.playing)return;const timer=setTimeout(()=>dispatch({type:'tick',length}),interval);return()=>clearTimeout(timer)},[state.index,state.playing,length,interval]);
  const action=(type,extra={})=>dispatch({type,length,...extra});
  return {...state,complete:state.index===length-1,play:()=>action('play'),pause:()=>action('pause'),next:()=>action('next'),reset:()=>action('reset'),seek:index=>action('seek',{index})};
}

export function RunnerControls({runner,label='Run simulation'}){
  return <div className="controls">
    <button className="primary" onClick={runner.playing?runner.pause:runner.play}>{runner.playing?'Ⅱ Pause':runner.complete?'↻ Run again':'▶ '+label}</button>
    <button onClick={runner.next} disabled={runner.complete}>Next step →</button>
    <button onClick={runner.reset} className="text-button">Reset</button>
  </div>
}
export function FlowSteps({steps,runner,compact=false}){
  return <div className={'flow-steps'+(compact?' compact':'')} role="group" aria-label="Simulation stages">
    {steps.map((step,i)=><div className="flow-cell" key={step.id||i}>
      <button type="button" className={'flow-node '+(i<runner.index?'done':i===runner.index?'active':'')} aria-pressed={i===runner.index} onClick={()=>runner.seek(i)}>
        <span className="node-icon" aria-hidden="true">{step.icon||String(i+1).padStart(2,'0')}</span>
        <span className="node-copy"><strong>{step.name}</strong><small>{step.tech}</small></span>
        <span className="node-state" aria-hidden="true">{i<runner.index?'✓':i===runner.index?'●':'○'}</span>
      </button>
      {i<steps.length-1&&<div className={'flow-connector '+(i<runner.index?'travelled':i===runner.index&&runner.playing?'moving':'')} aria-hidden="true"><i/></div>}
    </div>)}
  </div>
}
export function DetailPanel({step,title='Current stage',fallback='Run the simulation or select a step to inspect the input and result.'}){
  return <section className="panel stage-detail"><h3>{title}</h3>{step?<><div className="stage-meta"><span className={'status '+(step.error?'warning':'ok')}>{step.error?'Needs attention':'Processed'}</span><strong>{step.name}</strong></div><p>{step.description}</p>{step.input!==undefined&&<JsonBlock label="Input" value={step.input}/>}
  {step.output!==undefined&&<JsonBlock label="Output" value={step.output}/>}</>:<p className="muted">{fallback}</p>}</section>
}
export function JsonBlock({label,value}){return <div className="data-block"><div className="data-label">{label}</div><pre tabIndex={0}>{typeof value==='string'?value:JSON.stringify(value,null,2)}</pre></div>}
export function EventLog({steps,index}){
  return <section className="panel log-panel"><div className="panel-heading"><h3>Event trace</h3><span className="muted small">Simulated events</span></div><div role="log" aria-live="polite" aria-label="Simulation event trace" className="event-log">
    {index<0?<p className="muted">Waiting for a run.</p>:steps.slice(0,index+1).map((step,i)=><div className="event-row" key={step.id||i}><span className={'event-dot '+(step.error?'error':'')}/><div><strong>{step.name}</strong><small>{step.event||step.tech}</small></div><span className="event-order">{String(i+1).padStart(2,'0')}</span></div>)}
  </div></section>
}
export function ResultStrip({label,value,description,kind=''}){
  return <div className={'result-strip '+kind} aria-live="polite"><div><span className="small muted">{label}</span><strong>{value}</strong></div><p>{description}</p></div>
}
