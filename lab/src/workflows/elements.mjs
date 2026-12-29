export default {
 id:'elements',cardId:'1',order:6,title:'Periodic Table & Element Calculator',short:'Element Calculator',
 summary:'Follow a chemical formula from typed symbols to a transparent molar-mass calculation.',
 note:'Illustrative calculation using a common water formula. The tool looks up reference atomic weights; it does not predict chemical reactions.',
 result:'The user sees how a formula’s molar mass is calculated from its supported reference atomic weights, rather than getting an unexplained number.',
 steps:[
  {name:'Enter a formula',role:'person',detail:'A user types H₂O, the chemical formula for water, into the calculator.'},
  {name:'Recognize the elements',role:'process',detail:'The calculator reads the formula as two hydrogen atoms and one oxygen atom.'},
  {name:'Look up atomic weights',role:'data',detail:'The tool looks up supported reference weights, approximately 1.008 for hydrogen and 15.999 for oxygen.'},
  {name:'Calculate the total',role:'review',detail:'It multiplies each element’s weight by the number of atoms and adds the results.'},
  {name:'Explain the result',role:'output',detail:'For this example, the molar mass is approximately 18.015 grams per mole, with the contributing elements visible.'}
 ]
};
