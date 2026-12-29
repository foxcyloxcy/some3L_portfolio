import React,{useState} from 'react';
import {openingStock,services,totals,createSale,reconcile} from './laundry-model.mjs';
import {ResultStrip} from './shared.jsx';
const peso=n=>'₱'+n.toLocaleString('en-PH');
export default function LaundryLab(){
 const [sales,setSales]=useState([]),[service,setService]=useState('full'),[quantity,setQuantity]=useState('1'),[pricing,setPricing]=useState('promo'),[detergent,setDetergent]=useState(null),[fabcon,setFabcon]=useState(null),[error,setError]=useState('');
 const t=totals(sales),d=reconcile(t.washes,detergent),f=reconcile(t.washes,fabcon),invalid=d.status==='invalid'||f.status==='invalid',balanced=d.status==='balanced'&&f.status==='balanced';
 const record=()=>{const r=createSale(sales,service,quantity,pricing);if(r.error){setError(r.error);return}setSales(old=>[...old,r.sale]);setError('')};
 const reset=()=>{setSales([]);setDetergent(null);setFabcon(null);setQuantity('1');setService('full');setPricing('promo');setError('')};
 return <>
 <section className="panel"><div className="panel-heading"><div><h3>Point of sale</h3><p className="small muted">The LuckyMe model uses one detergent and one fabcon dose per recorded wash.</p></div><button className="text-button" onClick={reset}>Reset demo</button></div>
 <div className="pricing-switch" role="group" aria-label="Pricing mode">{['promo','regular'].map(p=><button key={p} aria-pressed={pricing===p} onClick={()=>setPricing(p)}>{p==='promo'?'Opening promo':'Regular pricing'}</button>)}</div>
 <div className="sale-services">{Object.entries(services).map(([id,s])=><button key={id} aria-pressed={service===id} onClick={()=>setService(id)}><strong>{s.label}</strong><span>{peso(s[pricing])}</span><small>{s.washes?'Wash':''}{s.washes&&s.dries?' + ':''}{s.dries?'Dry':''}</small></button>)}</div>
 <div className="sale-controls"><label className="field">Quantity<input type="number" min="1" max="20" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><button className="primary" onClick={record}>Record sale</button><button disabled={sales.length===0} onClick={()=>{setSales(old=>old.slice(0,-1));setError('')}}>Undo last</button></div>{error&&<p className="sale-error" role="alert">{error}</p>}
 </section>
 <div className="laundry-metrics" aria-live="polite">{[['Demo sales',peso(t.revenue)],['Recorded wash cycles',t.washes],['Recorded dry cycles',t.dries],['Service loads',t.loads]].map(([label,value])=><div className="panel" key={label}><span className="small muted">{label}</span><strong>{value}</strong></div>)}</div>
 <section className="panel"><div className="panel-heading"><div><h3>Inventory reconciliation</h3><p className="small muted">Opening count: {openingStock} doses each. Edit the closing count to simulate a stock variance.</p></div><button onClick={()=>{setDetergent(null);setFabcon(null)}}>Match recorded</button></div>
 <div className="inventory-grid">{[['Detergent',d,detergent,setDetergent],['Fabcon',f,fabcon,setFabcon]].map(([name,metric,observed,set])=><div key={name} className="inventory-item"><h4>{name}</h4><div className="inventory-stats"><div><small>Expected closing</small><strong>{metric.expected}</strong></div><div><small>Actual used</small><strong>{metric.used??'—'}</strong></div><div><small>Variance</small><strong>{metric.variance??'—'}</strong></div></div><label className="field">Observed {name.toLowerCase()} closing<input type="number" min="0" max={openingStock} step="1" value={observed??metric.expected} onChange={e=>set(e.target.value)}/></label><span className={'status '+(metric.status==='balanced'?'ok':'warning')}>{metric.status==='balanced'?'Balanced':metric.status==='invalid'?'Invalid count':metric.status==='underlogged'?'Underlogged consumption':'Overlogged consumption'}</span></div>)}</div>
 </section>
 <ResultStrip label="Inventory status" value={invalid?'Invalid stock count':balanced?'Balanced':'Variance detected'} description={invalid?'Enter whole counts between zero and opening stock.':balanced?'Observed consumption matches the recorded wash cycles.':'The difference between stock consumption and logged washes needs investigation.'} kind={balanced?'success':'warning'}/>
 <section className="panel sales-history"><h3>Sample transaction ledger</h3>{sales.length? <div className="ledger" role="list">{sales.map((s,i)=><div key={i} role="listitem"><span><strong>{s.label}</strong><small>{s.qty} × {peso(s.price)}</small></span><strong>{peso(s.price*s.qty)}</strong></div>)}</div>:<p className="muted">No sample transactions yet.</p>}</section>
 </>;
}
