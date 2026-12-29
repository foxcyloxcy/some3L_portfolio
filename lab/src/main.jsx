import React,{Suspense,lazy,useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {labs,loaders} from './registry.js';
import './styles.css';

const components = Object.fromEntries(Object.entries(loaders).map(([id,load])=>[id,lazy(load)]));
const getLab = () => labs.some(l=>l.id===location.hash.slice(1)) ? location.hash.slice(1) : 'voice';

class LabBoundary extends React.Component {
  constructor(props){super(props);this.state={failed:false}}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<div className="panel unavailable" role="alert"><h2>Unable to open this demo</h2><p>Try another lab or reload the page.</p><button onClick={()=>location.reload()}>Reload</button></div>:this.props.children}
}

function App(){
  const [current,setCurrent]=useState(getLab);
  const [theme,setTheme]=useState(document.documentElement.dataset.theme||'day');
  useEffect(()=>{const listen=()=>setCurrent(getLab());window.addEventListener('hashchange',listen);return()=>window.removeEventListener('hashchange',listen)},[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=theme==='night'?'#1b0100':'#fefff1'},[theme]);
  const lab=labs.find(l=>l.id===current)||labs[0];
  const Component=components[lab.id];
  const back='../?theme='+theme;
  return <>
    <a className="skip" href="#experience">Skip to demo</a>
    <header className="lab-top"><div className="shell header-inner">
      <a className="wordmark" href={back} aria-label="Lucky Llemos portfolio">LL<span>.</span></a>
      <a className="back-link" href={back}>← Portfolio</a>
      <div className="header-spacer"/>
      <button className="theme-toggle" onClick={()=>setTheme(t=>t==='day'?'night':'day')} aria-label={'Switch to '+(theme==='day'?'night':'day')+' theme'}>{theme==='day'?'☀':'☾'} <span>{theme==='day'?'Day':'Night'}</span></button>
    </div></header>
    <main className="shell lab-main" id="experience">
      <section className="lab-intro"><div><h1>Engineering Lab<span>.</span></h1><p>Explore how AI, real-time systems and business software work together.</p></div><span className="simulation-tag"><i/> Interactive simulations</span></section>
      <nav className="lab-tabs" aria-label="Choose a simulation">
        {labs.map((item,i)=><a key={item.id} className={'lab-tab '+(item.id===lab.id?'selected':'')} href={'#'+item.id} aria-current={item.id===lab.id?'page':undefined}><span className={'tab-symbol sym-'+item.id} aria-hidden="true">{['◉','◇','▤','▦'][i]}</span><span><strong>{item.short}</strong><small>{item.category}</small></span></a>)}
      </nav>
      <div className="lab-heading"><div><span className="eyebrow">{lab.category}</span><h2>{lab.title}</h2><p>{lab.description}</p></div><span className="sample-label">Synthetic data · not production</span></div>
      <LabBoundary key={lab.id}><Suspense fallback={<div className="panel unavailable" role="status">Loading simulation…</div>}>
        {Component?<Component key={lab.id} theme={theme}/>:<div className="panel unavailable"><h3>Coming soon</h3><p>Module is being developed independently.</p></div>}
      </Suspense></LabBoundary>
      <footer className="lab-foot"><span>Lucky Llemos · Learn · Lead · Launch</span><a href={back}>Back to portfolio ↗</a></footer>
    </main>
  </>
}
createRoot(document.getElementById('lab-root')).render(<App/>);
