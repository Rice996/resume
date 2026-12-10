(() => {
  const menu = document.getElementById('menu-toggle');
  const rail = document.getElementById('index');
  const current = document.getElementById('current-section');
  const links = [...document.querySelectorAll('#section-nav a')];
  const mobile = window.matchMedia('(max-width: 740px)');
  let visible = [];
  let pinned = null;
  let frame = 0;

  function setActive(link) {
    for (const item of links) {
      if (item === link) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    }
    current.textContent = link ? link.textContent : '';
  }

  function followScroll() {
    frame = 0;
    if (!visible.length) return;
    if (pinned) { setActive(pinned); return; }
    const threshold = mobile.matches ? 73 : 42;
    let active = visible[0];
    for (const item of visible) {
      if (item.section.getBoundingClientRect().top > threshold) break;
      active = item;
    }
    const page = document.documentElement;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2) {
      active = visible[visible.length - 1];
    }
    setActive(active.link);
  }

  function scheduleScroll() {
    if (!frame) frame = requestAnimationFrame(followScroll);
  }

  function closeMenu() { menu.setAttribute('aria-expanded', 'false'); }

  function sync() {
    visible = links.filter(link => !link.hidden).map(link => ({
      link, section: document.getElementById(link.hash.slice(1))
    }));
    rail.hidden = !visible.length;
    pinned = visible.find(item => item.link.hash === location.hash)?.link || null;
    followScroll();
  }

  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  for (const link of links) link.addEventListener('click', () => {
    closeMenu();
    pinned = link;
    setActive(link);
    const target = document.getElementById(link.hash.slice(1));
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
  document.addEventListener('click', event => { if (!rail.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu(); menu.focus();
    }
    if (['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' '].includes(event.key)) pinned = null;
  });
  for (const event of ['wheel','touchmove','pointerdown']) {
    window.addEventListener(event, () => { pinned = null; }, { passive: true });
  }
  window.addEventListener('scroll', scheduleScroll, {passive:true});
  window.addEventListener('hashchange', sync);
  window.addEventListener('resize', scheduleScroll);
  mobile.addEventListener('change', closeMenu);
  document.documentElement.classList.add('with-navigation');
  sync();
})();
