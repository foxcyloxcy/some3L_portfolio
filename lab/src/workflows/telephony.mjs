export default {
 id:'telephony',cardId:'3',order:0,title:'AI Telephony & Real-Time Systems',short:'AI Telephony',
 summary:'Follow a customer call from the first ring to an answer or human help.',
 note:'Illustrative communications workflow, not an employer’s internal architecture.',
 result:'The caller receives an answer, or the team receives the context needed to help.',
 steps:[
  {name:'Customer calls',role:'person',detail:'A customer calls a business, just as they would call a normal phone number.'},
  {name:'Connect the call',role:'gateway',detail:'The phone system connects the caller to the right conversation service.'},
  {name:'Understand the request',role:'ai',detail:'Speech is converted to text and the AI works out what the caller needs.'},
  {name:'Check the information',role:'data',detail:'The agent can check relevant business information through an approved tool instead of guessing.'},
  {name:'Respond to the caller',role:'output',detail:'The system speaks an answer. If it cannot handle the request safely, it can pass the caller to a person.'}
 ]
};
