(() => {
  'use strict';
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
})();
