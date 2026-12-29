export default {
 id:'affiliation',cardId:'2',order:8,title:'Commercial Affiliation',short:'Commercial Affiliation',
 summary:'Explore the planned journey from merchant offers to a useful deal discovery experience.',
 note:'Conceptual design for an in-development initiative, not a live offer aggregator or confirmed merchant integration.',
 result:'A shopper could compare relevant offers and follow a clearly identified merchant link, with source freshness taken into account.',
 steps:[
  {name:'Collect merchant offers',role:'gateway',detail:'The planned system obtains product and offer information from supported merchant sources.'},
  {name:'Check and organize offers',role:'data',detail:'It would organize prices, categories and source timestamps, and flag information that needs checking.'},
  {name:'Rank relevant deals',role:'process',detail:'The system would compare relevant products by criteria such as category and value.'},
  {name:'Shopper explores deals',role:'person',detail:'A shopper could browse or search the results and compare the information available.'},
  {name:'Open the merchant',role:'output',detail:'A clearly marked outbound link would take the shopper to the merchant, where current terms and availability can be confirmed.'}
 ]
};
