import React,{lazy,Suspense,useState} from 'react';
import {nodes,edges,routes,getNode,routeSteps} from './architecture-model.mjs';
import {useRunner,RunnerControls,DetailPanel,EventLog,ResultStrip} from './shared.jsx';
const Scene=lazy(()=>import('./Scene3D.jsx'));
class SceneBoundary extends React.Component{
 constructor(p){super(p);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<p role="alert" className="scene-message">3D is unavailable on this device. Switch to the 2D view below.</p>:this.props.children}
}
function ArchitectureRun({route,theme}){
 const {path,description}=routes[route],steps=routeSteps(routes[route]),runner=useRunner(path.length,1200);
 const [mode,setMode]=useState('2d'),[selected,select]=useState(null);
 const active=path[runner.index], inspected=selected||active||'agent';
 const node=getNode(inspected);
 const current=steps[runner.index];
 const activeEdge=runner.index>0?[path[runner.index-1],active]:[];
 const inspect=id=>{select(id);runner.pause()};
 const runAction=fn=>()=>{select(null);fn()};
 const controls={...runner,play:runAction(runner.play),next:runAction(runner.next),reset:runAction(runner.reset)};
 return <>
  <section className="panel architecture-panel">
    <div className="panel-heading"><div><h3>Request topology</h3><p className="small muted">Explore a service or trace a request across the system.</p></div><div className="view-switch" role="group" aria-label="Architecture view"><button aria-pressed={mode==='2d'} onClick={()=>setMode('2d')}>2D</button><button aria-pressed={mode==='3d'} onClick={()=>setMode('3d')}>Open 3D</button></div></div>
    {mode==='3d'?<div className="scene-wrap"><SceneBoundary><Suspense fallback={<p className="scene-message" role="status">Loading 3D engine…</p>}><Scene theme={theme} active={active} selected={inspected} activeEdge={activeEdge} onSelect={inspect} playing={runner.playing}/></Suspense></SceneBoundary><p className="scene-hint">Drag to orbit · pinch or scroll to zoom · select a node</p></div>:<div className="topology-grid" aria-label="2D service topology">{nodes.map(n=><button key={n.id} className={'service-node '+(n.id===active?'active':'')} data-node={n.id} aria-pressed={inspected===n.id} onClick={()=>inspect(n.id)}><span className="service-chip" style={{background:n.color}} aria-hidden="true"/><strong>{n.name}</strong><small>{n.tech}</small></button>)}<svg className="topology-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{edges.map(([a,b])=>{const locations={client:[10,50],ingress:[30,50],agent:[50,50],tools:[70,17],store:[90,17],human:[70,83]};const [x1,y1]=locations[a],[x2,y2]=locations[b];return <line key={a+b} x1={x1} y1={y1} x2={x2} y2={y2} className={activeEdge.includes(a)&&activeEdge.includes(b)?'active':''} vectorEffect="non-scaling-stroke"/>})}</svg></div>}
    {mode==='3d'&&<div className="service-list" aria-label="Select service">{nodes.map(n=><button key={n.id} aria-pressed={inspected===n.id} onClick={()=>inspect(n.id)}>{n.name}</button>)}</div>}
    <div className="route-progress" aria-live="polite">{runner.index<0?'Ready to trace':path.slice(0,runner.index+1).map(id=>getNode(id).name).join(' → ')}</div>
    <RunnerControls runner={controls} label="Trace request"/>
  </section>
  <ResultStrip label="Request outcome" value={runner.complete?(route==='healthy'?'Response delivered':'Escalated to human'):'Awaiting response'} description={runner.complete?description:'Select a route and trace the request.'} kind={runner.complete?'success':''}/>
  <div className="detail-grid"><DetailPanel title="Service inspector" step={selected||!current?{...node,input:{connectedTo:edges.filter(e=>e.includes(node.id)).map(e=>getNode(e.find(id=>id!==node.id)).name)},output:{role:node.tech}}:current}/><EventLog steps={steps} index={runner.index}/></div>
 </>;
}
export default function ArchitectureLab({theme}){
 const [route,setRoute]=useState('healthy');
 return <><div className="scenario-bar"><label htmlFor="architecture-route">Request route</label><select id="architecture-route" value={route} onChange={e=>setRoute(e.target.value)}>{Object.entries(routes).map(([id,r])=><option key={id} value={id}>{r.label}</option>)}</select></div><ArchitectureRun key={route} route={route} theme={theme}/></>;
}
