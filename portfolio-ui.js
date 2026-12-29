(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const nav = document.querySelector('.site-nav');
  const menu = document.querySelector('.nav-menu-toggle');
  const navLinks = [...document.querySelectorAll('.navlinks a')];
  function setMenu(open) {
    nav.toggleAttribute('data-menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false); menu.focus();
    }
  });
  const sections = [...document.querySelectorAll('main section[id]')];
  let sectionFrame = 0;
  function setCurrentSection() {
    sectionFrame = 0;
    const threshold = document.querySelector('header').getBoundingClientRect().height + 100;
    const active = sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1);
    navLinks.forEach(link => {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (!sectionFrame) sectionFrame = requestAnimationFrame(setCurrentSection);
  }, {passive: true});
  window.addEventListener('resize', setCurrentSection, {passive:true});
  setCurrentSection();
  const portrait = document.querySelector('.portrait-stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine)');
  const reset = () => {
    for (const key of ['--tilt-x','--tilt-y','--portrait-x','--portrait-y']) portrait.style.removeProperty(key);
  };
  portrait.addEventListener('pointermove', event => {
    if (motion.matches || !pointer.matches) return;
    const box = portrait.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - .5) * 2;
    const y = ((event.clientY - box.top) / box.height - .5) * 2;
    portrait.style.setProperty('--tilt-x', (-y * 3).toFixed(2) + 'deg');
    portrait.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
    portrait.style.setProperty('--portrait-x', (x * 3).toFixed(2) + 'px');
    portrait.style.setProperty('--portrait-y', (y * 2).toFixed(2) + 'px');
  }, {passive:true});
  portrait.addEventListener('pointerleave', reset);
  motion.addEventListener?.('change', reset);
})();
