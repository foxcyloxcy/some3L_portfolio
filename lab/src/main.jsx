import React,{Suspense,lazy,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {resolveWorkflow,validateWorkflow,getNode,edgeKey} from './workflow-model.mjs';
import './styles.css';

const Scene=lazy(()=>import('./Scene3D.jsx'));
const workflows=Object.values(import.meta.glob('./workflows/*.mjs',{eager:true,import:'default'})).filter(w=>Array.isArray(w.nodes)).map(validateWorkflow).sort((a,b)=>a.order-b.order);
const getWorkflow=()=>resolveWorkflow(location.hash,workflows);
class SceneBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
function FlatGraph({workflow,active,selected,activeEdge,visitedEdges,onSelect,warning}){
 const xs=workflow.nodes.map(n=>n.position[0]),zs=workflow.nodes.map(n=>n.position[2]);
 const x=n=>10+(n.position[0]-Math.min(...xs))/(Math.max(...xs)-Math.min(...xs))*80;
 const y=n=>18+(n.position[2]-Math.min(...zs))/(Math.max(...zs)-Math.min(...zs))*64;
 return <div className="topology2d" aria-label="2D service graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{workflow.edges.map(([a,b])=>{const aa=getNode(workflow,a),bb=getNode(workflow,b),key=edgeKey(a,b),current=activeEdge.length&&key===edgeKey(...activeEdge);return <line key={key} x1={x(aa)} y1={y(aa)} x2={x(bb)} y2={y(bb)} stroke={current?(warning?'#e77d48':'#e7aa4c'):visitedEdges.includes(key)?'#55a889':'var(--accent-2)'} strokeWidth={current?3:1.5} vectorEffect="non-scaling-stroke"/>})}</svg>{workflow.nodes.map(n=><button key={n.id} style={{left:x(n)+'%',top:y(n)+'%','--node-color':n.color}} aria-label={n.name} aria-pressed={selected===n.id} className={active===n.id?'active':''} onClick={()=>onSelect(n.id)}><i/><span>{n.short}</span></button>)}</div>;
}
function Walkthrough({workflow,theme}){
 const [routeId,setRouteId]=useState(workflow.routes[0].id),[view,setView]=useState('3d');
 const route=workflow.routes.find(r=>r.id===routeId);
 return <Run key={routeId} workflow={workflow} theme={theme} route={route} setRouteId={setRouteId} view={view} setView={setView}/>;
}
function Run({workflow,theme,route,setRouteId,view,setView}){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const [index,setIndex]=useState(0),[playing,setPlaying]=useState(!reduced),[selected,setSelected]=useState(null);
 const last=route.hops.length-1,hop=route.hops[index],current=getNode(workflow,hop.node),service=getNode(workflow,selected||hop.node),done=index===last&&!playing;
 const activeEdge=index?[route.hops[index-1].node,hop.node]:[];
 const visitedEdges=route.hops.slice(1,index+1).map((h,i)=>edgeKey(route.hops[i].node,h.node));
 useEffect(()=>{if(!playing)return;const timeout=setTimeout(()=>{if(index===last)setPlaying(false);else setIndex(i=>i+1)},index===last?1300:1900);return()=>clearTimeout(timeout)},[playing,index,last]);
 const choose=i=>{setIndex(Math.max(0,Math.min(last,i)));setPlaying(false);setSelected(null)};
 const inspect=id=>{setSelected(id);setPlaying(false)};
 const play=()=>{if(playing){setPlaying(false);return}if(index===last)setIndex(0);setSelected(null);setPlaying(true)};
 const graphProps={workflow,active:hop.node,selected:selected||hop.node,activeEdge,visitedEdges,onSelect:inspect,warning:hop.status==='warning'};
 const fallback=<div className="scene-message" role="status"><h3>3D isn’t available on this device.</h3><p>The same connected graph is available in 2D.</p><button onClick={()=>setView('2d')}>Use 2D view</button></div>;
 return <>
 <section className="scene-panel" aria-label="Project architecture">
  <div className="scene-top"><div><h2>System architecture</h2><p>Try a scenario. Follow the data, or select a service to inspect it.</p></div><div className="view-switch" role="group" aria-label="Architecture view"><button aria-pressed={view==='3d'} onClick={()=>setView('3d')}>3D</button><button aria-pressed={view==='2d'} onClick={()=>setView('2d')}>2D</button></div></div>
  <div className="route-toolbar"><label>Scenario<select aria-label="Choose scenario" value={route.id} onChange={e=>setRouteId(e.target.value)}>{workflow.routes.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label><div className="controls"><button className="primary" onClick={play}>{playing?'Ⅱ Pause':index===last?'↻ Run again':'▶ Run scenario'}</button><button onClick={()=>choose(index-1)} disabled={index===0} aria-label="Previous event">←</button><button onClick={()=>choose(index+1)} disabled={index===last} aria-label="Next event">→</button><button onClick={()=>choose(0)} aria-label="Restart">↺</button></div></div>
  <div className="architecture-layout"><div className="graph-pane">
   {view==='3d'?<div className="scene-frame"><SceneBoundary fallback={fallback}><Suspense fallback={<div className="scene-message" role="status">Loading 3D architecture…</div>}><Scene {...graphProps} theme={theme} playing={playing&&!reduced} packetKey={index} fallback={fallback}/></Suspense></SceneBoundary><span className="scene-hint">Drag to rotate · pinch or scroll to zoom · select a service</span></div>:<FlatGraph {...graphProps}/>}
   <div className="service-list" role="group" aria-label="Inspect services">{workflow.nodes.map(n=><button key={n.id} aria-pressed={service.id===n.id} onClick={()=>inspect(n.id)}><i style={{background:n.color}}/>{n.name}</button>)}</div>
  </div><aside className="run-panel">
    <div className="route-status"><span className={'live-dot '+(hop.status==='warning'?'warning':'')}/>{done?'Scenario complete':playing?'Simulation running':'Simulation paused'}</div>
    <div className={'event-detail '+(hop.status==='warning'?'warning':'')} aria-live={playing?'off':'polite'}><span className="event-name">{hop.event}</span><h3>{current.name}</h3><p>{hop.detail}</p><div className="data-label">Sample data</div><code>{hop.data}</code></div>
    <div className="node-panel"><span className="data-label">Service inspector</span><h3>{service.name}</h3><span className="service-tech">{service.tech}</span><p>{service.detail}</p>{selected&&<button className="text-button follow-button" onClick={()=>setSelected(null)}>Follow active event</button>}</div>
  </aside></div>
  <div className="trace"><h3>Event trace</h3><div className="trace-events" aria-label="Event trace">{route.hops.slice(0,index+1).map((h,i)=><button key={i} onClick={()=>choose(i)} aria-current={i===index?'step':undefined} className={h.status==='warning'?'warning':''}><span>{getNode(workflow,h.node).name}</span><code>{h.event}</code></button>)}</div></div>
 </section>
 <section className={'outcome '+(done?'complete':'')}><div><h3>{done?'Scenario result':'Expected outcome'}</h3><p>{route.result}</p></div>{done&&<span className="complete-mark">✓ Simulation complete</span>}</section>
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
