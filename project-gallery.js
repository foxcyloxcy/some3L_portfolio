(() => {
  'use strict';
  const featured = document.getElementById('featured-project');
  const grid = document.getElementById('project-grid');
  const cards = [...grid.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.getElementById('project-count');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = null;
  let busy = false;

  function setSelected(card) {
    selected = card;
    cards.forEach(item => {
      const active = item === card;
      item.classList.toggle('is-selected', active);
      const button = item.querySelector('.project-expand');
      button.setAttribute('aria-expanded', String(active));
      button.setAttribute('aria-controls', active ? 'featured-project' : item.querySelector('.project-reveal').id);
    });
  }
  function clear({restoreFocus = false} = {}) {
    const previous = selected;
    featured.replaceChildren();
    setSelected(null);
    if (restoreFocus && previous && !previous.hidden) previous.querySelector('.project-expand').focus();
  }
  function makeFeatured(card) {
    const copy = card.cloneNode(true);
    copy.classList.remove('is-selected');
    copy.classList.add('is-open');
    const reveal = copy.querySelector('.project-reveal');
    reveal.hidden = false;
    reveal.id = 'featured-detail-' + card.dataset.project;
    const button = copy.querySelector('.project-expand');
    button.setAttribute('aria-expanded','true');
    button.setAttribute('aria-controls',reveal.id);
    button.setAttribute('aria-label','Close ' + button.querySelector('strong').textContent + ' case study');
    button.addEventListener('click', () => clear({restoreFocus:true}));
    featured.replaceChildren(copy);
    setSelected(card);
    return copy;
  }
  function animate(card, bounds, target) {
    if (reduced.matches || typeof card.animate !== 'function') return Promise.resolve();
    const ghost = card.cloneNode(true);
    ghost.querySelectorAll('[id],[aria-controls]').forEach(element => {
      element.removeAttribute('id'); element.removeAttribute('aria-controls');
    });
    ghost.inert = true;
    ghost.setAttribute('aria-hidden','true');
    ghost.classList.add('project-transition-ghost');
    Object.assign(ghost.style,{position:'fixed',top:bounds.top+'px',left:bounds.left+'px',width:bounds.width+'px',height:bounds.height+'px',zIndex:'100',margin:'0',transformOrigin:'top left',overflow:'hidden',pointerEvents:'none'});
    document.body.append(ghost);
    const a = ghost.animate([
      {transform:'translate(0,0) scale(1)',opacity:0.88},
      {transform:'translate('+(target.left-bounds.left)+'px,'+(target.top-bounds.top)+'px) scale('+(target.width/bounds.width)+','+(Math.min(target.height,bounds.height*1.4)/bounds.height)+')',opacity:0}
    ],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
    return a.finished.catch(()=>{}).finally(()=>ghost.remove());
  }
  async function show(card) {
    if (busy) return;
    if (selected === card) { clear(); return; }
    busy = true;
    const bounds = card.getBoundingClientRect();
    const copy = makeFeatured(card);
    try {
      await animate(card,bounds,copy.getBoundingClientRect());
      if (selected !== card) return;
      const button = copy.querySelector('.project-expand');
      button.focus({preventScroll:true});
      featured.scrollIntoView({block:'start',behavior: reduced.matches ? 'auto' : 'smooth'});
    } finally { busy = false; }
  }
  cards.forEach(card => card.querySelector('.project-expand').addEventListener('click',()=>show(card)));
  function filter(category) {
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===category)));
    cards.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;});
    if (selected?.hidden) clear();
    count.textContent=cards.filter(card=>!card.hidden).length + ' projects shown';
  }
  filters.forEach(button=>button.addEventListener('click',()=>filter(button.dataset.filter)));
  document.addEventListener('portfolio:show-project', event => {
    const card = cards.find(item => item.dataset.project === event.detail);
    if (!card || busy) return;
    event.preventDefault();
    filter('all');
    if (card === selected) {
      featured.scrollIntoView({block:'start',behavior: reduced.matches?'auto':'smooth'});
      featured.querySelector('.project-expand').focus({preventScroll:true});
    } else show(card);
  });
  filter('all');
})();
