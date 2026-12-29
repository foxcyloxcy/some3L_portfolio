export const openingStock=20;
export const services={full:{label:'Full Service',promo:188,regular:198,washes:1,dries:1},wash:{label:'Wash only',promo:99,regular:99,washes:1,dries:0},dry:{label:'Dry + Fold',promo:119,regular:119,washes:0,dries:1}};
export function totals(sales){return sales.reduce((t,s)=>({revenue:t.revenue+s.price*s.qty,washes:t.washes+s.washes*s.qty,dries:t.dries+s.dries*s.qty,loads:t.loads+s.qty}),{revenue:0,washes:0,dries:0,loads:0})}
export function createSale(sales,service,qty,pricing){
 const item=services[service],n=Number(qty);
 if(!item||!['promo','regular'].includes(pricing)||!Number.isInteger(n)||n<1||n>20)return {error:'Choose a quantity from 1 to 20.'};
 if(totals(sales).washes+n*item.washes>openingStock)return {error:'Insufficient demo detergent or fabcon stock.'};
 return {sale:{service,label:item.label,price:item[pricing],qty:n,washes:item.washes,dries:item.dries}};
}
export function reconcile(washes,observed){
 const expected=openingStock-washes,raw=observed==null?expected:observed,n=String(raw).trim()===''?NaN:Number(raw);
 if(!Number.isInteger(n)||n<0||n>openingStock)return {expected,observed:null,used:null,variance:null,status:'invalid'};
 const used=openingStock-n,variance=used-washes;
 return {expected,observed:n,used,variance,status:variance===0?'balanced':variance>0?'underlogged':'overlogged'};
}
