import React,{Suspense,lazy,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {resolveWorkflow,validateWorkflow} from './workflow-model.mjs';
import './styles.css';

const Scene=lazy(()=>import('./Scene3D.jsx'));
const workflows=Object.values(import.meta.glob('./workflows/*.mjs',{eager:true,import:'default'})).map(validateWorkflow).sort((a,b)=>a.order-b.order);
const getWorkflow=()=>resolveWorkflow(location.hash,workflows);
class SceneBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
function Walkthrough({workflow,theme}){
 const [index,setIndex]=useState(0),[playing,setPlaying]=useState(false),[view,setView]=useState('3d');
 const last=workflow.steps.length-1,reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 useEffect(()=>{if(!playing)return;if(index===last){const finish=setTimeout(()=>setPlaying(false),1400);return()=>clearTimeout(finish)}const timeout=setTimeout(()=>setIndex(i=>Math.min(last,i+1)),2200);return()=>clearTimeout(timeout)},[playing,index,last]);
 const choose=i=>{setIndex(Math.max(0,Math.min(last,i)));setPlaying(false)};
 const play=()=>{if(playing){setPlaying(false);return}if(index===last)setIndex(0);setPlaying(true)};
 const step=workflow.steps[index];
 const fallback=<div className="scene-message" role="status"><h3>3D isn’t available on this device.</h3><p>You can still explore every step in the 2D view.</p><button onClick={()=>setView('2d')}>Use 2D view</button></div>;
 return <>
 <section className="scene-panel" aria-label="Project workflow">
  <div className="scene-top"><div><h2>Explore the workflow</h2><p>Follow the journey from start to finish.</p></div><div className="view-switch" role="group" aria-label="Workflow view"><button aria-pressed={view==='3d'} onClick={()=>setView('3d')}>3D</button><button aria-pressed={view==='2d'} onClick={()=>setView('2d')}>2D</button></div></div>
  {view==='3d'?<div className="scene-frame"><SceneBoundary fallback={fallback}><Suspense fallback={<div className="scene-message" role="status">Loading 3D view…</div>}><Scene workflow={workflow} theme={theme} index={index} playing={playing&&!reduced} onSelect={choose} fallback={fallback}/></Suspense></SceneBoundary><span className="scene-hint">Drag to rotate · pinch or scroll to zoom · tap a node</span></div>:<div className="flat-flow" aria-label="2D workflow">{workflow.steps.map((item,i)=><button key={i} aria-pressed={index===i} className={i<index?'visited':''} onClick={()=>choose(i)}><span>{i+1}</span>{item.name}</button>)}</div>}
  <div className="step-progress" role="group" aria-label="Workflow steps">{workflow.steps.map((item,i)=><button key={i} className={i<index?'visited':''} aria-current={index===i?'step':undefined} aria-label={'Step '+(i+1)+': '+item.name} onClick={()=>choose(i)}><span>{i+1}</span><strong>{item.name}</strong></button>)}</div>
  <div className="step-info" aria-live="polite"><div className="step-copy"><span className="step-count">Step {index+1} of {workflow.steps.length}</span><h3>{step.name}</h3><p>{step.detail}</p></div><div className="progress-indicator" aria-label={(index+1)+' of '+workflow.steps.length+' steps'}>{workflow.steps.map((_,i)=><i key={i} className={i<=index?'filled':''}/>)}</div></div>
  <div className="controls"><button className="primary" onClick={play}>{playing?'Ⅱ Pause':index===last?'↻ Play again':'▶ Play walkthrough'}</button><button onClick={()=>choose(index-1)} disabled={index===0}>← Previous</button><button onClick={()=>choose(index+1)} disabled={index===last}>Next →</button><button className="text-button" onClick={()=>choose(0)}>Restart</button></div>
 </section>
 <section className={'outcome '+(index===last?'complete':'')}><div><h3>What this achieves</h3><p>{workflow.result}</p></div>{index===last&&<span className="complete-mark">✓ End of workflow</span>}</section>
 <p className="workflow-note">{workflow.note}</p>
 </>;
}
function App(){
 const [workflow,setWorkflow]=useState(getWorkflow),[theme,setTheme]=useState(document.documentElement.dataset.theme||'day');
 useEffect(()=>{const listen=()=>{if(location.hash!=='#experience')setWorkflow(getWorkflow())};window.addEventListener('hashchange',listen);return()=>window.removeEventListener('hashchange',listen)},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=theme==='night'?'#1b0b08':'#f8f7ee'},[theme]);
 useEffect(()=>{document.title=workflow.title+' — How it works | Lucky Llemos'},[workflow]);
 const back='../?theme='+theme+'#projects';
 return <><a className="skip" href="#experience">Skip to workflow</a><header className="lab-top"><div className="shell header-inner"><a className="wordmark" href={back} aria-label="Lucky Llemos portfolio">LL<span>.</span></a><a className="back-link" href={back}>← All projects</a><div className="header-spacer"/><button className="theme-toggle" onClick={()=>setTheme(t=>t==='day'?'night':'day')} aria-label={'Switch to '+(theme==='day'?'night':'day')+' theme'}>{theme==='day'?'☀ Day':'☾ Night'}</button></div></header>
 <main className="shell lab-main" id="experience"><div className="intro"><div><p className="eyebrow">How it works</p><h1>{workflow.title}</h1><p className="summary">{workflow.summary}</p></div><label className="project-picker">Explore another project<select aria-label="Choose project" value={workflow.id} onChange={e=>{location.hash=e.target.value;setWorkflow(workflows.find(w=>w.id===e.target.value))}}>{workflows.map(w=><option key={w.id} value={w.id}>{w.short}</option>)}</select></label></div>
 <Walkthrough key={workflow.id} workflow={workflow} theme={theme}/>
 <footer className="lab-foot"><span>Lucky Llemos · Learn · Lead · Launch</span><a href={back}>Back to projects ↗</a></footer></main></>
}
createRoot(document.getElementById('lab-root')).render(<App/>);
