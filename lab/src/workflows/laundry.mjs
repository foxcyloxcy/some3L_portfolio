export default {
 id:'laundry',cardId:'laundry',order:1,title:'LuckyMe Laundry Management',short:'LuckyMe Laundry',
 summary:'See how a laundry service becomes a sale, cycle count and stock report.',
 note:'Illustrative shop workflow with sample values. Cycle counts are inferred from logged services and stock checks, not direct machine sensors.',
 result:'The owner can reconcile sales, wash cycles, supplies and expenses without relying on separate manual records.',
 steps:[
  {name:'Customer chooses service',role:'person',detail:'A customer selects wash, dry or full service. The staff records what the customer needs.'},
  {name:'Record the sale',role:'process',detail:'The app calculates the service price and saves the transaction in the daily sales record.'},
  {name:'Count wash and dry cycles',role:'gateway',detail:'The selected service updates the recorded wash and dry counts. This is a service-based count, not a machine sensor reading.'},
  {name:'Check supplies',role:'data',detail:'Staff compare opening and closing detergent and fabric conditioner stock with logged washes. Differences are flagged for review.'},
  {name:'Review the day',role:'output',detail:'The owner can see sales, service activity, expenses and stock differences together.'}
 ]
};
