/* MHUN — native interactions, preserving the original CSS. */
(() => {
  'use strict';
  // Decode public contact details only in the browser (basic anti-scraping).
  document.querySelectorAll('a[data-contact]').forEach(link => {
    const value = (link.dataset.contact.match(/../g) || []).map(hex => String.fromCharCode(parseInt(hex, 16))).join('');
    const isPhone = link.dataset.kind === 'tel';
    link.href = (isPhone ? 'tel:' : 'mailto:') + value;
    if (link.hasAttribute('data-contact-label')) {
      link.textContent = isPhone ? value.replace(/(\d{2})(?=\d)/g, '$1 ') : value;
    }
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...document.querySelectorAll('#main > .section')];
  const navLinks = [...document.querySelectorAll('#nav a[href^="#"]')];
  const syncSections = (focus = false) => {
    const active = sections.find(section => '#' + section.id === location.hash) || sections[0];
    if (!active) return;
    sections.forEach(section => { section.inert = section !== active; });
    navLinks.forEach(link => {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (focus) active.focus({preventScroll: true});
  };
  syncSections();
  window.addEventListener('hashchange', () => syncSections(true));
  const blob = document.querySelector('.intro .blob');
  const intro = blob?.closest('.intro');
  if (blob && intro) {
    let blobFrame = 0, blobPoint;
    const move = (event) => {
      if (intro.inert || reducedMotion.matches || !intro.getClientRects().length) return;
      blobPoint = { x: event.clientX, y: event.clientY };
      if (blobFrame) return;
      blobFrame = requestAnimationFrame(() => {
        blobFrame = 0;
        if (intro.inert || reducedMotion.matches || !intro.getClientRects().length) return;
        const rect = intro.getBoundingClientRect();
        blob.style.left = (blobPoint.x - rect.left - blob.offsetWidth / 2) + 'px';
        blob.style.top = (blobPoint.y - rect.top - blob.offsetHeight / 2) + 'px';
      });
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', (event) => {
      // Touch ends with pointerleave; retain the last revealed position.
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(blobFrame);
      blobFrame = 0;
      blob.style.removeProperty('left');
      blob.style.removeProperty('top');
    });
  }
  const themeToggle = document.querySelector('.theme-toggle');
  const toggleTheme = () => {
    const inverted = document.body.classList.toggle('color');
    themeToggle?.setAttribute('aria-pressed', String(inverted));
  };
  themeToggle?.addEventListener('click', toggleTheme);
  document.querySelector('.contact')?.addEventListener('click', (event) => {
    if (!event.target.closest('a, button, input, select, textarea')) {
      toggleTheme();
    }
  });
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    let frame = 0, timer = 0, point;
    const transition = () => {
      clearTimeout(timer);
      card.style.transition = '400ms cubic-bezier(.03,.98,.52,.99)';
      timer = setTimeout(() => { card.style.transition = ''; }, 400);
    };
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      card.style.willChange = 'transform';
      transition();
    });
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      point = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = card.getBoundingClientRect();
        if (!card.offsetWidth || !card.offsetHeight) return;
        const x = 10 - (point.x - rect.left) / card.offsetWidth * 20;
        const y = (point.y - rect.top) / card.offsetHeight * 20 - 10;
        card.style.transform = 'perspective(300px) rotateX(' + y.toFixed(2) + 'deg) rotateY(' + x.toFixed(2) + 'deg) scale3d(1,1,1)';
      });
    });
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      transition();
      card.style.transform = 'perspective(300px) rotateX(0deg) rotateY(0deg)';
      clearTimeout(timer);
      timer = setTimeout(() => {
        card.style.transition = '';
        card.style.removeProperty('will-change');
      }, 400);
    };
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
  });
})();
