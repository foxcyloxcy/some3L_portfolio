import React,{useState} from 'react';
import {receipts,receiptText,documentSteps,validate,expectedTotal} from './document-model.mjs';
import {useRunner,RunnerControls,FlowSteps,DetailPanel,ResultStrip,EventLog} from './shared.jsx';
const money=n=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(n);
function DocumentRun({sample}){
 const receipt=receipts[sample],[observed,setObserved]=useState(String(receipt.total)),runner=useRunner(4);
 const result=validate(receipt,observed),steps=documentSteps(receipt,observed);
 return <>
 <section className="panel"><h3>Document processing pipeline</h3><FlowSteps steps={steps} runner={runner}/><RunnerControls runner={runner} label="Process receipt"/></section>
 <div className="document-grid">
  <section className="panel"><h3>Source receipt</h3><article className="receipt" aria-label="Synthetic example receipt"><strong>{receipt.merchant}</strong><small>{receipt.date} · {receipt.reference}</small><hr/>{receipt.items.map(i=><div className="receipt-line" key={i.name}><span>{i.name} × {i.qty}</span><span>{money(i.unitPrice*i.qty)}</span></div>)}<hr/><div className="receipt-line total"><span>TOTAL</span><span>{money(receipt.total)}</span></div><p>EXAMPLE ONLY</p></article></section>
  <section className="panel"><h3>Human review</h3><p className="small muted">After extracting the fields, verify the observed total against the calculated line items.</p><div className="review-metrics"><div><span className="small muted">Calculated</span><strong>{runner.index>=2?money(expectedTotal(receipt)):'—'}</strong></div><div><span className="small muted">Variance</span><strong>{runner.complete&&result.variance!==null?money(result.variance):'—'}</strong></div></div><label className="field">Observed total (PHP)<input id="observed-total" type="number" min="0" step=".01" disabled={runner.index<2} value={observed} onChange={e=>setObserved(e.target.value)}/></label><button className="review-restore" disabled={runner.index<2} onClick={()=>setObserved(String(receipt.total))}>Restore extracted total</button></section>
 </div>
 <ResultStrip label="Validation status" value={!runner.complete?'Awaiting validation':result.status==='verified'?'Verified':result.status==='review'?'Needs review':'Invalid total'} description={!runner.complete?'Process the receipt to compare its totals.':result.status==='verified'?'The observed and calculated totals match.':result.status==='review'?'The totals disagree. Review the evidence and correct the observed total if appropriate.':'Enter a valid nonnegative amount.'} kind={runner.complete?(result.status==='verified'?'success':'warning'):''}/>
 <div className="detail-grid"><DetailPanel step={steps[runner.index]}/><EventLog steps={steps} index={runner.index}/></div>
 </>;
}
export default function DocumentLab(){const [sample,setSample]=useState('clean');return <><div className="scenario-bar"><label htmlFor="receipt-sample">Sample receipt</label><select id="receipt-sample" value={sample} onChange={e=>setSample(e.target.value)}>{Object.entries(receipts).map(([id,r])=><option key={id} value={id}>{r.label}</option>)}</select></div><DocumentRun key={sample} sample={sample}/></>}
