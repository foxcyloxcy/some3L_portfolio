export const receipts={
 clean:{label:'Consistent receipt',merchant:'Sample Supply Co.',date:'2026-12-15',reference:'DEMO-R001',items:[{name:'Detergent',qty:2,unitPrice:45},{name:'Softener',qty:1,unitPrice:30}],total:120},
 mismatch:{label:'Ambiguous total',merchant:'Sample Supply Co.',date:'2026-12-16',reference:'DEMO-R002',items:[{name:'Detergent',qty:3,unitPrice:45},{name:'Softener',qty:2,unitPrice:30}],total:185}
};
export const expectedTotal=receipt=>receipt.items.reduce((sum,i)=>sum+i.qty*i.unitPrice,0);
export function validate(receipt,observed){
 const value=typeof observed==='number'?observed:typeof observed==='string'&&observed.trim()!==''?Number(observed):NaN,expected=expectedTotal(receipt);
 if(!Number.isFinite(value)||value<0)return {status:'invalid',expected,observed:null,variance:null};
 const variance=Math.round((value-expected)*100)/100;
 return {status:variance===0?'verified':'review',expected,observed:value,variance};
}
export const receiptText=r=>[r.merchant,r.date,r.reference,...r.items.map(i=>i.name+'  ×'+i.qty+'  '+(i.qty*i.unitPrice).toFixed(2)),'TOTAL  '+r.total.toFixed(2)].join('\n');
export function documentSteps(receipt,observed){const result=validate(receipt,observed);return [
 {name:'Source document',tech:'Sample receipt',description:'Load a synthetic receipt. No files or personal information are uploaded.',input:{type:'receipt',source:'synthetic'},output:receiptText(receipt),event:'document.loaded'},
 {name:'Read text',tech:'OCR example',description:'Show the fixture’s pre-extracted text, not a live OCR model.',input:{format:'sample image equivalent'},output:receiptText(receipt),event:'ocr.example'},
 {name:'Extract fields',tech:'Structured JSON',description:'Convert the sample text into merchant, date, item and total fields.',input:receiptText(receipt),output:{merchant:receipt.merchant,date:receipt.date,items:receipt.items,extractedTotal:receipt.total},event:'fields.extracted'},
 {name:'Validate totals',tech:'Rules + review',description:'Compare the observed total with the sum of item quantities and prices.',input:{observedTotal:result.observed},output:result,error:result.status!=='verified',event:result.status==='verified'?'validation.passed':'validation.review'}
]}
