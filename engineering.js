(() => {
  'use strict';
  const data = {
    ai: {
      label:'AI & automation', title:'Make intelligence useful.',
      description:'Design AI-powered workflows that connect agent behavior to reliable tools and structured data, with validation and clear failure handling.',
      points:['AI integrations and agent workflows','Document extraction, classification and validation','Tool/API integration with observable outcomes'],
      projects:[['0','Document Data Extractor'],['3','AI Telephony']]
    },
    realtime: {
      label:'Real-time systems', title:'Engineer for the live moment.',
      description:'Build and troubleshoot communications systems where call routing, session lifecycle, latency and failure recovery matter.',
      points:['SIP, VoIP, LiveKit and AI voice integrations','Call-routing behavior and fallback paths','Observability, capacity evaluation and regression validation'],
      projects:[['3','AI Telephony & Real-Time Systems'],['6','Audio Recording Explorer']]
    },
    backend: {
      label:'Backend & cloud', title:'Build the foundation that lasts.',
      description:'Connect services, databases and deployment workflows with practical architecture, maintainability and traceable business rules.',
      points:['Node.js, NestJS, Laravel, SQL and API design','Cloud delivery, Docker and CI/CD','Validation, data integrity and pragmatic recovery paths'],
      projects:[['laundry','LuckyMe Laundry'],['4','Reloved Marketplace']]
    },
    product: {
      label:'Product engineering', title:'Make software solve real problems.',
      description:'Translate business workflows into usable, mobile-friendly products while considering delivery, maintainability and the people using them.',
      points:['Responsive full-stack web application development','Business workflows and operations tooling','Technical leadership and delivery coordination'],
      projects:[['laundry','LuckyMe Laundry'],['payple','Payple'],['4','Reloved Marketplace']]
    }
  };
  const buttons = [...document.querySelectorAll('[data-engineering]')];
  const points = document.getElementById('engineering-points');
  const projects = document.getElementById('engineering-projects');
  function setDiscipline(key) {
    const item = data[key];
    if (!item) return;
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.engineering===key)));
    document.getElementById('engineering-label').textContent=item.label;
    document.getElementById('engineering-title').textContent=item.title;
    document.getElementById('engineering-description').textContent=item.description;
    points.replaceChildren(...item.points.map(point=>Object.assign(document.createElement('li'),{textContent:point})));
    projects.replaceChildren(...item.projects.map(([id,label])=>{
      const link=document.createElement('a');link.href='#projects';link.dataset.showProject=id;link.textContent=label+' ↗';return link;
    }));
  }
  buttons.forEach(button=>button.addEventListener('click',()=>setDiscipline(button.dataset.engineering)));
  projects.addEventListener('click',event=>{
    const link=event.target.closest('[data-show-project]');
    if (!link) return;
    // An ordinary anchor remains usable when this enhancement is unavailable.
    const request = new CustomEvent('portfolio:show-project',{detail:link.dataset.showProject,cancelable:true});
    if (!document.dispatchEvent(request)) event.preventDefault();
  });
})();
